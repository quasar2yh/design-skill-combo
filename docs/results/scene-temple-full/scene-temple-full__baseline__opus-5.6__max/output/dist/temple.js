(()=>{var vu=0,yc=1,xu=2;var Ur=1,_u=2,tr=3,yi=0,Qe=1,Ne=2,Li=0,er=1,Mc=2,Sc=3,bc=4,ii=5;var Ni=100,yu=101,Mu=102,Su=103,bu=104,Tu=200,On=201,wu=202,Eu=203,Tc=204,wc=205,Au=206,Ru=207,Cu=208,Pu=209,Iu=210,Lu=211,Nu=212,Du=213,Fu=214,Ho=0,Go=1,Vo=2,Js=3,Wo=4,qo=5,Xo=6,Yo=7,Ec=0,Uu=1,Ou=2,Wn=0,Ac=1,Rc=2,Cc=3,Pc=4,Ic=5,Lc=6,Nc=7;var Dc=300,Di=301,ji=302,Or=303,Br=304,Dn=1e3,$e=1001,Zo=1002,he=1003,_a=1004;var Fc=1005;var _e=1006,Bu=1007;var un=1008;var _n=1009,Uc=1010,Oc=1011,nr=1012,ya=1013,Oe=1014,yn=1015,tn=1016,Ma=1017,Sa=1018,_s=1020,Bc=35902,zc=35899,kc=1021,Hc=1022,An=1023,fi=1026,Mi=1027,ba=1028,Ta=1029,Qi=1030,wa=1031;var Ea=1033,zr=33776,kr=33777,Hr=33778,Gr=33779,Aa=35840,Ra=35841,Ca=35842,Pa=35843,Ia=36196,La=37492,Na=37496,Da=37488,Fa=37489,Vr=37490,Ua=37491,Oa=37808,Ba=37809,za=37810,ka=37811,Ha=37812,Ga=37813,Va=37814,Wa=37815,qa=37816,Xa=37817,Ya=37818,Za=37819,Ka=37820,Ja=37821,$a=36492,ja=36494,Qa=36495,tl=36283,el=36284,Wr=36285,nl=36286;var yr=2300,Ko=2301,zo=2302,pc=2303,mc=2400,gc=2401,vc=2402;var zu=3200;var Gc=0,ku=1,Fi="",Nn="srgb",ms="srgb-linear",Mr="linear",xe="srgb";var ko=7680;var Hu=519,Gu=512,Vu=513,Wu=514,si=515,qu=516,Xu=517,Vc=518,Wc=519,Yu=35044,qr=35048;var Xr="300 es",Gn=2e3,Sr=2001;function Pf(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var If={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(If.Float16Array=Float16Array);function Lf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function br(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Zu(){let i=br("canvas");return i.style.display="block",i}var Vh={},$s=null;function qc(...i){let t="THREE."+i.shift();$s?$s("log",t,...i):console.log(t,...i)}function Ku(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Wt(...i){i=Ku(i);let t="THREE."+i.shift();if($s)$s("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Vt(...i){i=Ku(i);let t="THREE."+i.shift();if($s)$s("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function di(...i){let t=i.join(" ");t in Vh||(Vh[t]=!0,Wt(...i))}function Ju(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var $u={[Ho]:Ho,[Vo]:Xo,[Wo]:Wo,[Js]:qo,[Go]:Go,[Xo]:Vo,[Yo]:Yo,[qo]:Js},pi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Gl=Math.PI/180,Jo=180/Math.PI;function Yr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(cn[i&255]+cn[i>>8&255]+cn[i>>16&255]+cn[i>>24&255]+"-"+cn[t&255]+cn[t>>8&255]+"-"+cn[t>>16&15|64]+cn[t>>24&255]+"-"+cn[e&63|128]+cn[e>>8&255]+"-"+cn[e>>16&255]+cn[e>>24&255]+cn[n&255]+cn[n>>8&255]+cn[n>>16&255]+cn[n>>24&255]).toLowerCase()}function ae(i,t,e){return Math.max(t,Math.min(e,i))}function Nf(i,t){return(i%t+t)%t}function Vl(i,t,e){return(1-e)*i+e*t}function il(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Xc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Df(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Xc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Ff(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Xc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var jc=class jc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};jc.prototype.isVector2=!0;var zt=jc,Vn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,l){let a=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],d=r[o+0],g=r[o+1],m=r[o+2],y=r[o+3];if(h!==y||a!==d||c!==g||u!==m){let f=a*d+c*g+u*m+h*y;f<0&&(d=-d,g=-g,m=-m,y=-y,f=-f);let p=1-l;if(f<.9995){let x=Math.acos(f),M=Math.sin(x);p=Math.sin(p*x)/M,l=Math.sin(l*x)/M,a=a*p+d*l,c=c*p+g*l,u=u*p+m*l,h=h*p+y*l}else{a=a*p+d*l,c=c*p+g*l,u=u*p+m*l,h=h*p+y*l;let x=1/Math.sqrt(a*a+c*c+u*u+h*h);a*=x,c*=x,u*=x,h*=x}}t[e]=a,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let l=n[s],a=n[s+1],c=n[s+2],u=n[s+3],h=r[o],d=r[o+1],g=r[o+2],m=r[o+3];return t[e]=l*m+u*h+a*g-c*d,t[e+1]=a*m+u*d+c*h-l*g,t[e+2]=c*m+u*g+l*d-a*h,t[e+3]=u*m-l*h-a*d-c*g,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,l=Math.cos,a=Math.sin,c=l(n/2),u=l(s/2),h=l(r/2),d=a(n/2),g=a(s/2),m=a(r/2);switch(o){case"XYZ":this._x=d*u*h+c*g*m,this._y=c*g*h-d*u*m,this._z=c*u*m+d*g*h,this._w=c*u*h-d*g*m;break;case"YXZ":this._x=d*u*h+c*g*m,this._y=c*g*h-d*u*m,this._z=c*u*m-d*g*h,this._w=c*u*h+d*g*m;break;case"ZXY":this._x=d*u*h-c*g*m,this._y=c*g*h+d*u*m,this._z=c*u*m+d*g*h,this._w=c*u*h-d*g*m;break;case"ZYX":this._x=d*u*h-c*g*m,this._y=c*g*h+d*u*m,this._z=c*u*m-d*g*h,this._w=c*u*h+d*g*m;break;case"YZX":this._x=d*u*h+c*g*m,this._y=c*g*h+d*u*m,this._z=c*u*m-d*g*h,this._w=c*u*h-d*g*m;break;case"XZY":this._x=d*u*h-c*g*m,this._y=c*g*h-d*u*m,this._z=c*u*m+d*g*h,this._w=c*u*h+d*g*m;break;default:Wt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],l=e[5],a=e[9],c=e[2],u=e[6],h=e[10],d=n+l+h;if(d>0){let g=.5/Math.sqrt(d+1);this._w=.25/g,this._x=(u-a)*g,this._y=(r-c)*g,this._z=(o-s)*g}else if(n>l&&n>h){let g=2*Math.sqrt(1+n-l-h);this._w=(u-a)/g,this._x=.25*g,this._y=(s+o)/g,this._z=(r+c)/g}else if(l>h){let g=2*Math.sqrt(1+l-n-h);this._w=(r-c)/g,this._x=(s+o)/g,this._y=.25*g,this._z=(a+u)/g}else{let g=2*Math.sqrt(1+h-n-l);this._w=(o-s)/g,this._x=(r+c)/g,this._y=(a+u)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ae(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,l=e._x,a=e._y,c=e._z,u=e._w;return this._x=n*u+o*l+s*c-r*a,this._y=s*u+o*a+r*l-n*c,this._z=r*u+o*c+n*a-s*l,this._w=o*u-n*l-s*a-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,l=this.dot(t);l<0&&(n=-n,s=-s,r=-r,o=-o,l=-l);let a=1-e;if(l<.9995){let c=Math.acos(l),u=Math.sin(c);a=Math.sin(a*c)/u,e=Math.sin(e*c)/u,this._x=this._x*a+n*e,this._y=this._y*a+s*e,this._z=this._z*a+r*e,this._w=this._w*a+o*e,this._onChangeCallback()}else this._x=this._x*a+n*e,this._y=this._y*a+s*e,this._z=this._z*a+r*e,this._w=this._w*a+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Qc=class Qc{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Wh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Wh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,l=t.z,a=t.w,c=2*(o*s-l*n),u=2*(l*e-r*s),h=2*(r*n-o*e);return this.x=e+a*c+o*h-l*u,this.y=n+a*u+l*c-r*h,this.z=s+a*h+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this.z=ae(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this.z=ae(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,l=e.y,a=e.z;return this.x=s*a-r*l,this.y=r*o-n*a,this.z=n*l-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Wl.copy(this).projectOnVector(t),this.sub(Wl)}reflect(t){return this.sub(Wl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Qc.prototype.isVector3=!0;var K=Qc,Wl=new K,Wh=new Vn,th=class th{constructor(t,e,n,s,r,o,l,a,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,l,a,c)}set(t,e,n,s,r,o,l,a,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=l,u[3]=e,u[4]=r,u[5]=a,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],l=n[3],a=n[6],c=n[1],u=n[4],h=n[7],d=n[2],g=n[5],m=n[8],y=s[0],f=s[3],p=s[6],x=s[1],M=s[4],_=s[7],w=s[2],S=s[5],v=s[8];return r[0]=o*y+l*x+a*w,r[3]=o*f+l*M+a*S,r[6]=o*p+l*_+a*v,r[1]=c*y+u*x+h*w,r[4]=c*f+u*M+h*S,r[7]=c*p+u*_+h*v,r[2]=d*y+g*x+m*w,r[5]=d*f+g*M+m*S,r[8]=d*p+g*_+m*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],l=t[5],a=t[6],c=t[7],u=t[8];return e*o*u-e*l*c-n*r*u+n*l*a+s*r*c-s*o*a}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],l=t[5],a=t[6],c=t[7],u=t[8],h=u*o-l*c,d=l*a-u*r,g=c*r-o*a,m=e*h+n*d+s*g;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return t[0]=h*y,t[1]=(s*c-u*n)*y,t[2]=(l*n-s*o)*y,t[3]=d*y,t[4]=(u*e-s*a)*y,t[5]=(s*r-l*e)*y,t[6]=g*y,t[7]=(n*a-c*e)*y,t[8]=(o*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,l){let a=Math.cos(r),c=Math.sin(r);return this.set(n*a,n*c,-n*(a*o+c*l)+o+t,-s*c,s*a,-s*(-c*o+a*l)+l+e,0,0,1),this}scale(t,e){return di("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ql.makeScale(t,e)),this}rotate(t){return di("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ql.makeRotation(-t)),this}translate(t,e){return di("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ql.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};th.prototype.isMatrix3=!0;var Kt=th,ql=new Kt,qh=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Xh=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Uf(){let i={enabled:!0,workingColorSpace:ms,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===xe&&(s.r=Pi(s.r),s.g=Pi(s.g),s.b=Pi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===xe&&(s.r=Ks(s.r),s.g=Ks(s.g),s.b=Ks(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fi?Mr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ms]:{primaries:t,whitePoint:n,transfer:Mr,toXYZ:qh,fromXYZ:Xh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Nn},outputColorSpaceConfig:{drawingBufferColorSpace:Nn}},[Nn]:{primaries:t,whitePoint:n,transfer:xe,toXYZ:qh,fromXYZ:Xh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Nn}}}),i}var oe=Uf();function Pi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ks(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Fs,$o=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Fs===void 0&&(Fs=br("canvas")),Fs.width=t.width,Fs.height=t.height;let s=Fs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Fs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=br("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Pi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Pi(e[n]/255)*255):e[n]=Pi(e[n]);return{data:e,width:t.width,height:t.height}}else return Wt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Of=0,js=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=Yr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,l=s.length;o<l;o++)s[o].isDataTexture?r.push(Xl(s[o].image)):r.push(Xl(s[o]))}else r=Xl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Xl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?$o.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Wt("Texture: Unable to serialize Texture."),{})}var Bf=0,Yl=new K,xn=class i extends pi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=$e,s=$e,r=_e,o=un,l=An,a=_n,c=i.DEFAULT_ANISOTROPY,u=Fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Bf++}),this.uuid=Yr(),this.name="",this.source=new js(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=a,this.offset=new zt(0,0),this.repeat=new zt(1,1),this.center=new zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Yl).x}get height(){return this.source.getSize(Yl).y}get depth(){return this.source.getSize(Yl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Wt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Wt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Dc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Dn:t.x=t.x-Math.floor(t.x);break;case $e:t.x=t.x<0?0:1;break;case Zo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Dn:t.y=t.y-Math.floor(t.y);break;case $e:t.y=t.y<0?0:1;break;case Zo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};xn.DEFAULT_IMAGE=null;xn.DEFAULT_MAPPING=Dc;xn.DEFAULT_ANISOTROPY=1;var eh=class eh{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ae(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,a=t.elements,c=a[0],u=a[4],h=a[8],d=a[1],g=a[5],m=a[9],y=a[2],f=a[6],p=a[10];if(Math.abs(u-d)<.01&&Math.abs(h-y)<.01&&Math.abs(m-f)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+y)<.1&&Math.abs(m+f)<.1&&Math.abs(c+g+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,_=(g+1)/2,w=(p+1)/2,S=(u+d)/4,v=(h+y)/4,T=(m+f)/4;return M>_&&M>w?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=S/n,r=v/n):_>w?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=S/s,r=T/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=v/r,s=T/r),this.set(n,s,r,e),this}let x=Math.sqrt((f-m)*(f-m)+(h-y)*(h-y)+(d-u)*(d-u));return Math.abs(x)<.001&&(x=1),this.x=(f-m)/x,this.y=(h-y)/x,this.z=(d-u)/x,this.w=Math.acos((c+g+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ae(this.x,t.x,e.x),this.y=ae(this.y,t.y,e.y),this.z=ae(this.z,t.z,e.z),this.w=ae(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ae(this.x,t,e),this.y=ae(this.y,t,e),this.z=ae(this.z,t,e),this.w=ae(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};eh.prototype.isVector4=!0;var $t=eh,jo=class extends pi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:_e,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new $t(0,0,t,e),this.scissorTest=!1,this.viewport=new $t(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new xn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:_e,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let l=this.textures[r],a=l.images?l.images[0]:l.image;a.width=t,a.height=e,a.depth=n,l.isData3DTexture!==!0&&(l.isArrayTexture=a.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new js(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Le=class extends jo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Tr=class extends xn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=he,this.minFilter=he,this.wrapR=$e,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Qo=class extends xn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=he,this.minFilter=he,this.wrapR=$e,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var xa=class xa{constructor(t,e,n,s,r,o,l,a,c,u,h,d,g,m,y,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,l,a,c,u,h,d,g,m,y,f)}set(t,e,n,s,r,o,l,a,c,u,h,d,g,m,y,f){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=l,p[13]=a,p[2]=c,p[6]=u,p[10]=h,p[14]=d,p[3]=g,p[7]=m,p[11]=y,p[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new xa().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Us.setFromMatrixColumn(t,0).length(),r=1/Us.setFromMatrixColumn(t,1).length(),o=1/Us.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),l=Math.sin(n),a=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let d=o*u,g=o*h,m=l*u,y=l*h;e[0]=a*u,e[4]=-a*h,e[8]=c,e[1]=g+m*c,e[5]=d-y*c,e[9]=-l*a,e[2]=y-d*c,e[6]=m+g*c,e[10]=o*a}else if(t.order==="YXZ"){let d=a*u,g=a*h,m=c*u,y=c*h;e[0]=d+y*l,e[4]=m*l-g,e[8]=o*c,e[1]=o*h,e[5]=o*u,e[9]=-l,e[2]=g*l-m,e[6]=y+d*l,e[10]=o*a}else if(t.order==="ZXY"){let d=a*u,g=a*h,m=c*u,y=c*h;e[0]=d-y*l,e[4]=-o*h,e[8]=m+g*l,e[1]=g+m*l,e[5]=o*u,e[9]=y-d*l,e[2]=-o*c,e[6]=l,e[10]=o*a}else if(t.order==="ZYX"){let d=o*u,g=o*h,m=l*u,y=l*h;e[0]=a*u,e[4]=m*c-g,e[8]=d*c+y,e[1]=a*h,e[5]=y*c+d,e[9]=g*c-m,e[2]=-c,e[6]=l*a,e[10]=o*a}else if(t.order==="YZX"){let d=o*a,g=o*c,m=l*a,y=l*c;e[0]=a*u,e[4]=y-d*h,e[8]=m*h+g,e[1]=h,e[5]=o*u,e[9]=-l*u,e[2]=-c*u,e[6]=g*h+m,e[10]=d-y*h}else if(t.order==="XZY"){let d=o*a,g=o*c,m=l*a,y=l*c;e[0]=a*u,e[4]=-h,e[8]=c*u,e[1]=d*h+y,e[5]=o*u,e[9]=g*h-m,e[2]=m*h-g,e[6]=l*u,e[10]=y*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(zf,t,kf)}lookAt(t,e,n){let s=this.elements;return In.subVectors(t,e),In.lengthSq()===0&&(In.z=1),In.normalize(),Hi.crossVectors(n,In),Hi.lengthSq()===0&&(Math.abs(n.z)===1?In.x+=1e-4:In.z+=1e-4,In.normalize(),Hi.crossVectors(n,In)),Hi.normalize(),fo.crossVectors(In,Hi),s[0]=Hi.x,s[4]=fo.x,s[8]=In.x,s[1]=Hi.y,s[5]=fo.y,s[9]=In.y,s[2]=Hi.z,s[6]=fo.z,s[10]=In.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],l=n[4],a=n[8],c=n[12],u=n[1],h=n[5],d=n[9],g=n[13],m=n[2],y=n[6],f=n[10],p=n[14],x=n[3],M=n[7],_=n[11],w=n[15],S=s[0],v=s[4],T=s[8],z=s[12],F=s[1],G=s[5],q=s[9],N=s[13],I=s[2],k=s[6],X=s[10],V=s[14],b=s[3],R=s[7],C=s[11],P=s[15];return r[0]=o*S+l*F+a*I+c*b,r[4]=o*v+l*G+a*k+c*R,r[8]=o*T+l*q+a*X+c*C,r[12]=o*z+l*N+a*V+c*P,r[1]=u*S+h*F+d*I+g*b,r[5]=u*v+h*G+d*k+g*R,r[9]=u*T+h*q+d*X+g*C,r[13]=u*z+h*N+d*V+g*P,r[2]=m*S+y*F+f*I+p*b,r[6]=m*v+y*G+f*k+p*R,r[10]=m*T+y*q+f*X+p*C,r[14]=m*z+y*N+f*V+p*P,r[3]=x*S+M*F+_*I+w*b,r[7]=x*v+M*G+_*k+w*R,r[11]=x*T+M*q+_*X+w*C,r[15]=x*z+M*N+_*V+w*P,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],l=t[5],a=t[9],c=t[13],u=t[2],h=t[6],d=t[10],g=t[14],m=t[3],y=t[7],f=t[11],p=t[15],x=a*g-c*d,M=l*g-c*h,_=l*d-a*h,w=o*g-c*u,S=o*d-a*u,v=o*h-l*u;return e*(y*x-f*M+p*_)-n*(m*x-f*w+p*S)+s*(m*M-y*w+p*v)-r*(m*_-y*S+f*v)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],l=t[9],a=t[2],c=t[6],u=t[10];return e*(o*u-l*c)-n*(r*u-l*a)+s*(r*c-o*a)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],l=t[5],a=t[6],c=t[7],u=t[8],h=t[9],d=t[10],g=t[11],m=t[12],y=t[13],f=t[14],p=t[15],x=e*l-n*o,M=e*a-s*o,_=e*c-r*o,w=n*a-s*l,S=n*c-r*l,v=s*c-r*a,T=u*y-h*m,z=u*f-d*m,F=u*p-g*m,G=h*f-d*y,q=h*p-g*y,N=d*p-g*f,I=x*N-M*q+_*G+w*F-S*z+v*T;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/I;return t[0]=(l*N-a*q+c*G)*k,t[1]=(s*q-n*N-r*G)*k,t[2]=(y*v-f*S+p*w)*k,t[3]=(d*S-h*v-g*w)*k,t[4]=(a*F-o*N-c*z)*k,t[5]=(e*N-s*F+r*z)*k,t[6]=(f*_-m*v-p*M)*k,t[7]=(u*v-d*_+g*M)*k,t[8]=(o*q-l*F+c*T)*k,t[9]=(n*F-e*q-r*T)*k,t[10]=(m*S-y*_+p*x)*k,t[11]=(h*_-u*S-g*x)*k,t[12]=(l*z-o*G-a*T)*k,t[13]=(e*G-n*z+s*T)*k,t[14]=(y*M-m*w-f*x)*k,t[15]=(u*w-h*M+d*x)*k,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,l=t.y,a=t.z,c=r*o,u=r*l;return this.set(c*o+n,c*l-s*a,c*a+s*l,0,c*l+s*a,u*l+n,u*a-s*o,0,c*a-s*l,u*a+s*o,r*a*a+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,l=e._z,a=e._w,c=r+r,u=o+o,h=l+l,d=r*c,g=r*u,m=r*h,y=o*u,f=o*h,p=l*h,x=a*c,M=a*u,_=a*h,w=n.x,S=n.y,v=n.z;return s[0]=(1-(y+p))*w,s[1]=(g+_)*w,s[2]=(m-M)*w,s[3]=0,s[4]=(g-_)*S,s[5]=(1-(d+p))*S,s[6]=(f+x)*S,s[7]=0,s[8]=(m+M)*v,s[9]=(f-x)*v,s[10]=(1-(d+y))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Us.set(s[0],s[1],s[2]).length(),l=Us.set(s[4],s[5],s[6]).length(),a=Us.set(s[8],s[9],s[10]).length();r<0&&(o=-o),jn.copy(this);let c=1/o,u=1/l,h=1/a;return jn.elements[0]*=c,jn.elements[1]*=c,jn.elements[2]*=c,jn.elements[4]*=u,jn.elements[5]*=u,jn.elements[6]*=u,jn.elements[8]*=h,jn.elements[9]*=h,jn.elements[10]*=h,e.setFromRotationMatrix(jn),n.x=o,n.y=l,n.z=a,this}makePerspective(t,e,n,s,r,o,l=Gn,a=!1){let c=this.elements,u=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),g=(n+s)/(n-s),m,y;if(a)m=r/(o-r),y=o*r/(o-r);else if(l===Gn)m=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(l===Sr)m=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=g,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,l=Gn,a=!1){let c=this.elements,u=2/(e-t),h=2/(n-s),d=-(e+t)/(e-t),g=-(n+s)/(n-s),m,y;if(a)m=1/(o-r),y=o/(o-r);else if(l===Gn)m=-2/(o-r),y=-(o+r)/(o-r);else if(l===Sr)m=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=g,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};xa.prototype.isMatrix4=!0;var Yt=xa,Us=new K,jn=new Yt,zf=new K(0,0,0),kf=new K(1,1,1),Hi=new K,fo=new K,In=new K,Yh=new Yt,Zh=new Vn,mi=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],l=s[8],a=s[1],c=s[5],u=s[9],h=s[2],d=s[6],g=s[10];switch(e){case"XYZ":this._y=Math.asin(ae(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,g),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ae(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,g),this._z=Math.atan2(a,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(ae(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,g),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(a,r));break;case"ZYX":this._y=Math.asin(-ae(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,g),this._z=Math.atan2(a,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(l,g));break;case"XZY":this._z=Math.asin(-ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-u,g),this._y=0);break;default:Wt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Yh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Yh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Zh.setFromEuler(this),this.setFromQuaternion(Zh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mi.DEFAULT_ORDER="XYZ";var wr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Hf=0,Kh=new K,Os=new Vn,wi=new Yt,po=new K,pr=new K,Gf=new K,Vf=new Vn,Jh=new K(1,0,0),$h=new K(0,1,0),jh=new K(0,0,1),Qh={type:"added"},Wf={type:"removed"},Bs={type:"childadded",child:null},Zl={type:"childremoved",child:null},Kl=!0,Jl=!0,gi=class i extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Hf++}),this.uuid=Yr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new K,e=new mi,n=new Vn,s=new K(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Yt},normalMatrix:{value:new Kt}}),this.matrix=new Yt,this.matrixWorld=new Yt,this.matrixAutoUpdate=Kl,this.matrixWorldAutoUpdate=Jl,this.matrixWorldNeedsUpdate=!1,this.layers=new wr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Os.setFromAxisAngle(t,e),this.quaternion.multiply(Os),this}rotateOnWorldAxis(t,e){return Os.setFromAxisAngle(t,e),this.quaternion.premultiply(Os),this}rotateX(t){return this.rotateOnAxis(Jh,t)}rotateY(t){return this.rotateOnAxis($h,t)}rotateZ(t){return this.rotateOnAxis(jh,t)}translateOnAxis(t,e){return Kh.copy(t).applyQuaternion(this.quaternion),this.position.add(Kh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Jh,t)}translateY(t){return this.translateOnAxis($h,t)}translateZ(t){return this.translateOnAxis(jh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(wi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?po.copy(t):po.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),pr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?wi.lookAt(pr,po,this.up):wi.lookAt(po,pr,this.up),this.quaternion.setFromRotationMatrix(wi),s&&(wi.extractRotation(s.matrixWorld),Os.setFromRotationMatrix(wi),this.quaternion.premultiply(Os.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Vt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Qh),Bs.child=t,this.dispatchEvent(Bs),Bs.child=null):Vt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Wf),Zl.child=t,this.dispatchEvent(Zl),Zl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),wi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),wi.multiply(t.parent.matrixWorld)),t.applyMatrix4(wi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Qh),Bs.child=t,this.dispatchEvent(Bs),Bs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,t,Gf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pr,Vf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,l=r.length;o<l;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(l=>({...l})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(l,a){return l[a.uuid]===void 0&&(l[a.uuid]=a.toJSON(t)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let a=l.shapes;if(Array.isArray(a))for(let c=0,u=a.length;c<u;c++){let h=a[c];r(t.shapes,h)}else r(t.shapes,a)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let a=0,c=this.material.length;a<c;a++)l.push(r(t.materials,this.material[a]));s.material=l}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){let a=this.animations[l];s.animations.push(r(t.animations,a))}}if(e){let l=o(t.geometries),a=o(t.materials),c=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),g=o(t.animations),m=o(t.nodes);l.length>0&&(n.geometries=l),a.length>0&&(n.materials=a),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),g.length>0&&(n.animations=g),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(l){let a=[];for(let c in l){let u=l[c];delete u.metadata,a.push(u)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return di('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Kl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){di('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Kl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return di('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Jl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){di('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Jl=t}};gi.DEFAULT_UP=new K(0,1,0);var Ue=class extends gi{constructor(){super(),this.isGroup=!0,this.type="Group"}},qf={type:"move"},Qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,l=this._targetRay,a=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let y of t.hand.values()){let f=e.getJointPose(y,n),p=this._getHandJoint(c,y);f!==null&&(p.matrix.fromArray(f.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=f.radius),p.visible=f!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),g=.02,m=.005;c.inputState.pinching&&d>g+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=g-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else a!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,a.eventsEnabled&&a.dispatchEvent({type:"gripUpdated",data:t,target:this})));l!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(qf)))}return l!==null&&(l.visible=s!==null),a!==null&&(a.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ue;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},ju={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qn={h:0,s:0,l:0},hs={h:0,s:0,l:0};function $l(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var kt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=Nf(t,1),e=ae(e,0,1),n=ae(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=$l(o,r,t+1/3),this.g=$l(o,r,t),this.b=$l(o,r,t-1/3)}return oe.colorSpaceToWorking(this,s),this}setStyle(t,e=Nn){function n(r){r!==void 0&&parseFloat(r)<1&&Wt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],l=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Wt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Wt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Nn){let n=ju[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Wt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Pi(t.r),this.g=Pi(t.g),this.b=Pi(t.b),this}copyLinearToSRGB(t){return this.r=Ks(t.r),this.g=Ks(t.g),this.b=Ks(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Nn){return oe.workingToColorSpace(hn.copy(this),t),Math.round(ae(hn.r*255,0,255))*65536+Math.round(ae(hn.g*255,0,255))*256+Math.round(ae(hn.b*255,0,255))}getHexString(t=Nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.workingToColorSpace(hn.copy(this),e);let n=hn.r,s=hn.g,r=hn.b,o=Math.max(n,s,r),l=Math.min(n,s,r),a,c,u=(l+o)/2;if(l===o)a=0,c=0;else{let h=o-l;switch(c=u<=.5?h/(o+l):h/(2-o-l),o){case n:a=(s-r)/h+(s<r?6:0);break;case s:a=(r-n)/h+2;break;case r:a=(n-s)/h+4;break}a/=6}return t.h=a,t.s=c,t.l=u,t}getRGB(t,e=oe.workingColorSpace){return oe.workingToColorSpace(hn.copy(this),e),t.r=hn.r,t.g=hn.g,t.b=hn.b,t}getStyle(t=Nn){oe.workingToColorSpace(hn.copy(this),t);let e=hn.r,n=hn.g,s=hn.b;return t!==Nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Qn),this.setHSL(Qn.h+t,Qn.s+e,Qn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Qn),t.getHSL(hs),Qn.s===0&&(Qn.h=hs.h),hs.s===0&&(hs.h=Qn.h);let n=Vl(Qn.h,hs.h,e),s=Vl(Qn.s,hs.s,e),r=Vl(Qn.l,hs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hn=new kt;kt.NAMES=ju;var je=class extends gi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mi,this.environmentIntensity=1,this.environmentRotation=new mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ti=new K,Ei=new K,jl=new K,Ai=new K,zs=new K,ks=new K,tu=new K,Ql=new K,tc=new K,ec=new K,nc=new $t,ic=new $t,sc=new $t,Er=class i{constructor(t=new K,e=new K,n=new K){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ti.subVectors(t,e),s.cross(ti);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ti.subVectors(s,e),Ei.subVectors(n,e),jl.subVectors(t,e);let o=ti.dot(ti),l=ti.dot(Ei),a=ti.dot(jl),c=Ei.dot(Ei),u=Ei.dot(jl),h=o*c-l*l;if(h===0)return r.set(0,0,0),null;let d=1/h,g=(c*a-l*u)*d,m=(o*u-l*a)*d;return r.set(1-g-m,m,g)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ai)===null?!1:Ai.x>=0&&Ai.y>=0&&Ai.x+Ai.y<=1}static getInterpolation(t,e,n,s,r,o,l,a){return this.getBarycoord(t,e,n,s,Ai)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(r,Ai.x),a.addScaledVector(o,Ai.y),a.addScaledVector(l,Ai.z),a)}static getInterpolatedAttribute(t,e,n,s,r,o){return nc.setScalar(0),ic.setScalar(0),sc.setScalar(0),nc.fromBufferAttribute(t,e),ic.fromBufferAttribute(t,n),sc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(nc,r.x),o.addScaledVector(ic,r.y),o.addScaledVector(sc,r.z),o}static isFrontFacing(t,e,n,s){return ti.subVectors(n,e),Ei.subVectors(t,e),ti.cross(Ei).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ti.subVectors(this.c,this.b),Ei.subVectors(this.a,this.b),ti.cross(Ei).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,l;zs.subVectors(s,n),ks.subVectors(r,n),Ql.subVectors(t,n);let a=zs.dot(Ql),c=ks.dot(Ql);if(a<=0&&c<=0)return e.copy(n);tc.subVectors(t,s);let u=zs.dot(tc),h=ks.dot(tc);if(u>=0&&h<=u)return e.copy(s);let d=a*h-u*c;if(d<=0&&a>=0&&u<=0&&a-u>0)return o=a/(a-u),e.copy(n).addScaledVector(zs,o);ec.subVectors(t,r);let g=zs.dot(ec),m=ks.dot(ec);if(m>=0&&g<=m)return e.copy(r);let y=g*c-a*m;if(y<=0&&c>=0&&m<=0)return l=c/(c-m),e.copy(n).addScaledVector(ks,l);let f=u*m-g*h;if(f<=0&&h-u>=0&&g-m>=0)return tu.subVectors(r,s),l=(h-u)/(h-u+(g-m)),e.copy(s).addScaledVector(tu,l);let p=1/(f+y+d);return o=y*p,l=d*p,e.copy(n).addScaledVector(zs,o).addScaledVector(ks,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},vi=class{constructor(t=new K(1/0,1/0,1/0),e=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ei.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ei.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ei.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,l=r.count;o<l;o++)t.isMesh===!0?t.getVertexPosition(o,ei):ei.fromBufferAttribute(r,o),ei.applyMatrix4(t.matrixWorld),this.expandByPoint(ei);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),mo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),mo.copy(n.boundingBox)),mo.applyMatrix4(t.matrixWorld),this.union(mo)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,ei),ei.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(mr),go.subVectors(this.max,mr),Hs.subVectors(t.a,mr),Gs.subVectors(t.b,mr),Vs.subVectors(t.c,mr),!rc(Xf,Hs,Gs,Vs,go)))return!1;Gi.subVectors(Gs,Hs),Vi.subVectors(Vs,Gs),us.subVectors(Hs,Vs);let e=[0,-Gi.z,Gi.y,0,-Vi.z,Vi.y,0,-us.z,us.y,Gi.z,0,-Gi.x,Vi.z,0,-Vi.x,us.z,0,-us.x,-Gi.y,Gi.x,0,-Vi.y,Vi.x,0,-us.y,us.x,0];return rc(e,Hs,Gs,Vs,go)?(vo.crossVectors(Gi,Vi),e=[vo.x,vo.y,vo.z],rc(e,Hs,Gs,Vs,go)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ei).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ei).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ri),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ri=[new K,new K,new K,new K,new K,new K,new K,new K],ei=new K,mo=new vi,Hs=new K,Gs=new K,Vs=new K,Gi=new K,Vi=new K,us=new K,mr=new K,go=new K,vo=new K,ds=new K,Xf=[1,0,0,0,1,0,0,0,1];function rc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ds.fromArray(i,r);let l=s.x*Math.abs(ds.x)+s.y*Math.abs(ds.y)+s.z*Math.abs(ds.z),a=t.dot(ds),c=e.dot(ds),u=n.dot(ds);if(Math.max(-Math.max(a,c,u),Math.min(a,c,u))>l)return!1}return!0}var Ge=new K,xo=new zt,Yf=0,Ae=class extends pi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Yf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Yu,this.updateRanges=[],this.gpuType=yn,this.version=0,this._normalizationScale=t!==void 0?Xc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)xo.fromBufferAttribute(this,e),xo.applyMatrix3(t),this.setXY(e,xo.x,xo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Df(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ff(t,this.array)}};var Ar=class extends Ae{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Rr=class extends Ae{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var vn=class extends Ae{constructor(t,e,n){super(new Float32Array(t),e,n)}},Zf=new vi,gr=new K,oc=new K,xi=class{constructor(t=new K,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Zf.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;gr.subVectors(t,this.center);let e=gr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(gr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(oc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(gr.copy(t.center).add(oc)),this.expandByPoint(gr.copy(t.center).sub(oc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Kf=0,Hn=new Yt,ac=new gi,Ws=new K,Ln=new vi,vr=new vi,hi=new K,_o=new K,yo=new K,wn=class i extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=Yr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Pf(t)?Rr:Ar)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Hn.makeRotationFromQuaternion(t),this.applyMatrix4(Hn),this}rotateX(t){return Hn.makeRotationX(t),this.applyMatrix4(Hn),this}rotateY(t){return Hn.makeRotationY(t),this.applyMatrix4(Hn),this}rotateZ(t){return Hn.makeRotationZ(t),this.applyMatrix4(Hn),this}translate(t,e,n){return Hn.makeTranslation(t,e,n),this.applyMatrix4(Hn),this}scale(t,e,n){return Hn.makeScale(t,e,n),this.applyMatrix4(Hn),this}lookAt(t){return ac.lookAt(t),ac.updateMatrix(),this.applyMatrix4(ac.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ws).negate(),this.translate(Ws.x,Ws.y,Ws.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new vn(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Wt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Vt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Ln.setFromBufferAttribute(r),this.morphTargetsRelative?(_o.addVectors(this.boundingBox.min,Ln.min),yo.addVectors(this.boundingBox.max,Ln.max),this.boundingBox.expandByPoint(_o),this.boundingBox.expandByPoint(yo)):(this.boundingBox.expandByPoint(Ln.min),this.boundingBox.expandByPoint(Ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Vt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Vt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new K,1/0);return}if(t){let n=this.boundingSphere.center;if(Ln.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let l=e[r];vr.setFromBufferAttribute(l),this.morphTargetsRelative?(_o.addVectors(Ln.min,vr.min),yo.addVectors(Ln.max,vr.max),Ln.expandByPoint(_o),Ln.expandByPoint(yo)):(Ln.expandByPoint(vr.min),Ln.expandByPoint(vr.max))}Ln.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)hi.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(hi));if(e)for(let r=0,o=e.length;r<o;r++){let l=e[r],a=this.morphTargetsRelative;for(let c=0,u=l.count;c<u;c++)hi.fromBufferAttribute(l,c),a&&(Ws.fromBufferAttribute(t,c),hi.add(Ws)),s=Math.max(s,n.distanceToSquared(hi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Vt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Vt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ae(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let l=[],a=[],c=new Uint8Array(n.count);for(let z=0;z<n.count;z++)l[z]=new K,a[z]=new K;let u=new K,h=new K,d=new K,g=new zt,m=new zt,y=new zt,f=new K,p=new K;function x(z,F,G){c[z]=c[F]=c[G]=1,u.fromBufferAttribute(n,z),h.fromBufferAttribute(n,F),d.fromBufferAttribute(n,G),g.fromBufferAttribute(r,z),m.fromBufferAttribute(r,F),y.fromBufferAttribute(r,G),h.sub(u),d.sub(u),m.sub(g),y.sub(g);let q=1/(m.x*y.y-y.x*m.y);isFinite(q)&&(f.copy(h).multiplyScalar(y.y).addScaledVector(d,-m.y).multiplyScalar(q),p.copy(d).multiplyScalar(m.x).addScaledVector(h,-y.x).multiplyScalar(q),l[z].add(f),l[F].add(f),l[G].add(f),a[z].add(p),a[F].add(p),a[G].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let z=0,F=M.length;z<F;++z){let G=M[z],q=G.start,N=G.count;for(let I=q,k=Math.min(t.count,q+N);I<k;I+=3)x(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let _=new K,w=new K,S=new K,v=new K;function T(z){S.fromBufferAttribute(s,z),v.copy(S);let F=l[z];_.copy(F),_.sub(S.multiplyScalar(S.dot(F))).normalize(),_.lengthSq()===0&&(Math.abs(v.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(v,_).normalize()),w.crossVectors(v,F);let q=w.dot(a[z])<0?-1:1;o.setXYZW(z,_.x,_.y,_.z,q)}for(let z=0,F=n.count;z<F;++z)c[z]&&T(z);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ae(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,g=n.count;d<g;d++)n.setXYZ(d,0,0,0);let s=new K,r=new K,o=new K,l=new K,a=new K,c=new K,u=new K,h=new K;if(t)for(let d=0,g=t.count;d<g;d+=3){let m=t.getX(d+0),y=t.getX(d+1),f=t.getX(d+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,y),o.fromBufferAttribute(e,f),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),l.fromBufferAttribute(n,m),a.fromBufferAttribute(n,y),c.fromBufferAttribute(n,f),l.add(u),a.add(u),c.add(u),n.setXYZ(m,l.x,l.y,l.z),n.setXYZ(y,a.x,a.y,a.z),n.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,g=e.count;d<g;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)hi.fromBufferAttribute(t,e),hi.normalize(),t.setXYZ(e,hi.x,hi.y,hi.z)}toNonIndexed(){function t(l,a){let c=l.array,u=l.itemSize,h=l.normalized,d=new c.constructor(a.length*u),g=0,m=0;for(let y=0,f=a.length;y<f;y++){l.isInterleavedBufferAttribute?g=a[y]*l.data.stride+l.offset:g=a[y]*u;for(let p=0;p<u;p++)d[m++]=c[g++]}return new Ae(d,u,h)}if(this.index===null)return Wt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let l in s){let a=s[l],c=t(a,n);e.setAttribute(l,c)}let r=this.morphAttributes;for(let l in r){let a=[],c=r[l];for(let u=0,h=c.length;u<h;u++){let d=c[u],g=t(d,n);a.push(g)}e.morphAttributes[l]=a}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let l=0,a=o.length;l<a;l++){let c=o[l];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let a=this.parameters;for(let c in a)a[c]!==void 0&&(t[c]=a[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let a in n){let c=n[a];t.data.attributes[a]=c.toJSON(t.data)}let s={},r=!1;for(let a in this.morphAttributes){let c=this.morphAttributes[a],u=[];for(let h=0,d=c.length;h<d;h++){let g=c[h];u.push(g.toJSON(t.data))}u.length>0&&(s[a]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let l=this.boundingSphere;return l!==null&&(t.data.boundingSphere=l.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,g=h.length;d<g;d++)u.push(h[d].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,u=o.length;c<u;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());let a=t.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var lc=new K,Jf=new K,$f=new Kt,ni=class{constructor(t=new K(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=lc.subVectors(n,e).cross(Jf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(lc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||$f.getNormalMatrix(t),s=this.coplanarPoint(lc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},jf=0,gs=class extends pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:jf++}),this.uuid=Yr(),this.name="",this.type="Material",this.blending=er,this.side=yi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Tc,this.blendDst=wc,this.blendEquation=Ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=Js,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Hu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ko,this.stencilZFail=ko,this.stencilZPass=ko,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Wt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Wt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let l in r){let a=r[l];delete a.metadata,o.push(a)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new kt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ni().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new zt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new zt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ci=new K,cc=new K,Mo=new K,So=new K,ta=class{constructor(t=new K,e=new K(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ci)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ci.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ci.copy(this.origin).addScaledVector(this.direction,e),Ci.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){cc.copy(t).add(e).multiplyScalar(.5),Mo.copy(e).sub(t).normalize(),So.copy(this.origin).sub(cc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Mo),l=So.dot(this.direction),a=-So.dot(Mo),c=So.lengthSq(),u=Math.abs(1-o*o),h,d,g,m;if(u>0)if(h=o*a-l,d=o*l-a,m=r*u,h>=0)if(d>=-m)if(d<=m){let y=1/u;h*=y,d*=y,g=h*(h+o*d+2*l)+d*(o*h+d+2*a)+c}else d=r,h=Math.max(0,-(o*d+l)),g=-h*h+d*(d+2*a)+c;else d=-r,h=Math.max(0,-(o*d+l)),g=-h*h+d*(d+2*a)+c;else d<=-m?(h=Math.max(0,-(-o*r+l)),d=h>0?-r:Math.min(Math.max(-r,-a),r),g=-h*h+d*(d+2*a)+c):d<=m?(h=0,d=Math.min(Math.max(-r,-a),r),g=d*(d+2*a)+c):(h=Math.max(0,-(o*r+l)),d=h>0?r:Math.min(Math.max(-r,-a),r),g=-h*h+d*(d+2*a)+c);else d=o>0?-r:r,h=Math.max(0,-(o*d+l)),g=-h*h+d*(d+2*a)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(cc).addScaledVector(Mo,d),g}intersectSphere(t,e){if(t.radius<0)return null;Ci.subVectors(t.center,this.origin);let n=Ci.dot(this.direction),s=Ci.dot(Ci)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),l=n-o,a=n+o;return a<0?null:l<0?this.at(a,e):this.at(l,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,l,a,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(l=(t.min.z-d.z)*h,a=(t.max.z-d.z)*h):(l=(t.max.z-d.z)*h,a=(t.min.z-d.z)*h),n>a||l>s)||((l>n||n!==n)&&(n=l),(a<s||s!==s)&&(s=a),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ci)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,l=this.direction,a=l.x,c=l.y,u=l.z,h=t.x-o.x,d=t.y-o.y,g=t.z-o.z,m=e.x-o.x,y=e.y-o.y,f=e.z-o.z,p=n.x-o.x,x=n.y-o.y,M=n.z-o.z,_=Math.abs(a),w=Math.abs(c),S=Math.abs(u),v,T,z,F,G,q,N,I,k,X,V,b;if(_>=w&&_>=S?(z=a,q=h,k=m,b=p,a>=0?(v=c,T=u,F=d,G=g,N=y,I=f,X=x,V=M):(v=u,T=c,F=g,G=d,N=f,I=y,X=M,V=x)):w>=S?(z=c,q=d,k=y,b=x,c>=0?(v=u,T=a,F=g,G=h,N=f,I=m,X=M,V=p):(v=a,T=u,F=h,G=g,N=m,I=f,X=p,V=M)):(z=u,q=g,k=f,b=M,u>=0?(v=a,T=c,F=h,G=d,N=m,I=y,X=p,V=x):(v=c,T=a,F=d,G=h,N=y,I=m,X=x,V=p)),z===0)return null;let R=v/z,C=T/z,P=1/z,U=F-R*q,O=G-C*q,D=N-R*k,H=I-C*k,J=X-R*b,Q=V-C*b,Z=J*H-Q*D,et=U*Q-O*J,at=D*O-H*U;if(s){if(Z<0||et<0||at<0)return null}else if((Z<0||et<0||at<0)&&(Z>0||et>0||at>0))return null;let ot=Z+et+at;if(ot===0)return null;let Et=P*(Z*q+et*k+at*b);return(ot>0?Et<0:Et>0)?null:this.at(Et/ot,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ea=class extends gs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mi,this.combine=Ec,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},eu=new Yt,fs=new ta,bo=new xi,nu=new K,To=new K,wo=new K,Eo=new K,iu=new K,su=new K,ru=new K,Ao=new zt,Ro=new zt,Co=new zt,hc=new $t,Po=new $t,ou=new K,Io=new K,Nt=class extends gi{constructor(t=new wn,e=new ea){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],l=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(o&&a){Po.setScalar(0);for(let c=0,u=o.length;c<u;c++){let h=a[c];h!==0&&(hc.fromBufferAttribute(o[c],e),l?Po.addScaledVector(hc,h):Po.addScaledVector(hc.sub(n),h))}n.add(Po)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),bo.copy(n.boundingSphere),bo.applyMatrix4(r),fs.copy(t.ray).recast(t.near),!(bo.containsPoint(fs.origin)===!1&&(fs.intersectSphere(bo,nu)===null||fs.origin.distanceToSquared(nu)>(t.far-t.near)**2))&&(eu.copy(r).invert(),fs.copy(t.ray).applyMatrix4(eu),!(n.boundingBox!==null&&fs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,fs)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,l=r.index,a=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,g=r.drawRange;if(l!==null)if(Array.isArray(o))for(let m=0,y=d.length;m<y;m++){let f=d[m],p=o[f.materialIndex],x=Math.max(f.start,g.start),M=Math.min(l.count,Math.min(f.start+f.count,g.start+g.count));for(let _=x,w=M;_<w;_+=3){let S=l.getX(_),v=l.getX(_+1),T=l.getX(_+2);s=Lo(this,p,t,n,c,u,h,S,v,T),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let m=Math.max(0,g.start),y=Math.min(l.count,g.start+g.count);for(let f=m,p=y;f<p;f+=3){let x=l.getX(f),M=l.getX(f+1),_=l.getX(f+2);s=Lo(this,o,t,n,c,u,h,x,M,_),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}else if(a!==void 0)if(Array.isArray(o))for(let m=0,y=d.length;m<y;m++){let f=d[m],p=o[f.materialIndex],x=Math.max(f.start,g.start),M=Math.min(a.count,Math.min(f.start+f.count,g.start+g.count));for(let _=x,w=M;_<w;_+=3){let S=_,v=_+1,T=_+2;s=Lo(this,p,t,n,c,u,h,S,v,T),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let m=Math.max(0,g.start),y=Math.min(a.count,g.start+g.count);for(let f=m,p=y;f<p;f+=3){let x=f,M=f+1,_=f+2;s=Lo(this,o,t,n,c,u,h,x,M,_),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}}};function Qf(i,t,e,n,s,r,o,l){let a;if(t.side===Qe?a=n.intersectTriangle(o,r,s,!0,l):a=n.intersectTriangle(s,r,o,t.side===yi,l),a===null)return null;Io.copy(l),Io.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Io);return c<e.near||c>e.far?null:{distance:c,point:Io.clone(),object:i}}function Lo(i,t,e,n,s,r,o,l,a,c){i.getVertexAttribute("position",l,To),i.getVertexAttribute("position",a,wo),i.getVertexAttribute("position",c,Eo);let u=Qf(i,t,e,n,To,wo,Eo,ou);if(u){let h=new K;Er.getBarycoord(ou,To,wo,Eo,h),s&&(i.getVertexAttribute("uv",l,Ao),i.getVertexAttribute("uv",a,Ro),i.getVertexAttribute("uv",c,Co),u.uv=new zt().addScaledVector(Ao,h.x).addScaledVector(Ro,h.y).addScaledVector(Co,h.z)),r&&(i.getVertexAttribute("uv1",l,Ao),i.getVertexAttribute("uv1",a,Ro),i.getVertexAttribute("uv1",c,Co),u.uv1=new zt().addScaledVector(Ao,h.x).addScaledVector(Ro,h.y).addScaledVector(Co,h.z)),o&&(i.getVertexAttribute("normal",l,iu),i.getVertexAttribute("normal",a,su),i.getVertexAttribute("normal",c,ru),u.normal=new K().addScaledVector(iu,h.x).addScaledVector(su,h.y).addScaledVector(ru,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:l,b:a,c,normal:new K,materialIndex:0};Er.getNormal(To,wo,Eo,d.normal),u.face=d,u.barycoord=h}return u}var Cr=class extends xn{constructor(t=null,e=1,n=1,s,r,o,l,a,c=he,u=he,h,d){super(null,o,l,a,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Fn=class extends Ae{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},qs=new Yt,au=new Yt,No=[],lu=new vi,tp=new Yt,xr=new Nt,_r=new xi,En=class extends Nt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Fn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,tp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new vi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,qs),lu.copy(t.boundingBox).applyMatrix4(qs),this.boundingBox.union(lu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new xi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,qs),_r.copy(t.boundingSphere).applyMatrix4(qs),this.boundingSphere.union(_r)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let l=0;l<n.length;l++)n[l]=s[o+l]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(xr.geometry=this.geometry,xr.material=this.material,xr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_r.copy(this.boundingSphere),_r.applyMatrix4(n),t.ray.intersectsSphere(_r)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,qs),au.multiplyMatrices(n,qs),xr.matrixWorld=au,xr.raycast(t,No);for(let o=0,l=No.length;o<l;o++){let a=No[o];a.instanceId=r,a.object=this,e.push(a)}No.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Fn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Cr(new Float32Array(s*this.count),s,this.count,ba,yn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let l=this.geometry.morphTargetsRelative?1:1-o,a=s*t;return r[a]=l,r.set(n,a+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ps=new xi,ep=new zt(.5,.5),Do=new K,vs=class{constructor(t=new ni,e=new ni,n=new ni,s=new ni,r=new ni,o=new ni){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let l=this.planes;return l[0].copy(t),l[1].copy(e),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Gn,n=!1){let s=this.planes,r=t.elements,o=r[0],l=r[1],a=r[2],c=r[3],u=r[4],h=r[5],d=r[6],g=r[7],m=r[8],y=r[9],f=r[10],p=r[11],x=r[12],M=r[13],_=r[14],w=r[15];if(s[0].setComponents(c-o,g-u,p-m,w-x).normalize(),s[1].setComponents(c+o,g+u,p+m,w+x).normalize(),s[2].setComponents(c+l,g+h,p+y,w+M).normalize(),s[3].setComponents(c-l,g-h,p-y,w-M).normalize(),n)s[4].setComponents(a,d,f,_).normalize(),s[5].setComponents(c-a,g-d,p-f,w-_).normalize();else if(s[4].setComponents(c-a,g-d,p-f,w-_).normalize(),e===Gn)s[5].setComponents(c+a,g+d,p+f,w+_).normalize();else if(e===Sr)s[5].setComponents(a,d,f,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ps.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ps.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ps)}intersectsSprite(t){ps.center.set(0,0,0);let e=ep.distanceTo(t.center);return ps.radius=.7071067811865476+e,ps.applyMatrix4(t.matrixWorld),this.intersectsSphere(ps)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Do.x=s.normal.x>0?t.max.x:t.min.x,Do.y=s.normal.y>0?t.max.y:t.min.y,Do.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Do)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},cu=new Yt,na=class i{constructor(){this.coordinateSystem=Gn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];cu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new vs),n[s].setFromProjectionMatrix(cu,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new vs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Pr=class extends xn{constructor(t=[],e=Di,n,s,r,o,l,a,c,u){super(t,e,n,s,r,o,l,a,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},_i=class extends xn{constructor(t,e,n,s,r,o,l,a,c){super(t,e,n,s,r,o,l,a,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Xe=class extends xn{constructor(t,e,n=Oe,s,r,o,l=he,a=he,c,u=fi,h=1){if(u!==fi&&u!==Mi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:h};super(d,s,r,o,l,a,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new js(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ir=class extends Xe{constructor(t,e=Oe,n=Di,s,r,o=he,l=he,a,c=fi){let u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,n,s,r,o,l,a,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Lr=class extends xn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},qi=class i extends wn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let l=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let a=[],c=[],u=[],h=[],d=0,g=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(a),this.setAttribute("position",new vn(c,3)),this.setAttribute("normal",new vn(u,3)),this.setAttribute("uv",new vn(h,2));function m(y,f,p,x,M,_,w,S,v,T,z){let F=_/v,G=w/T,q=_/2,N=w/2,I=S/2,k=v+1,X=T+1,V=0,b=0,R=new K;for(let C=0;C<X;C++){let P=C*G-N;for(let U=0;U<k;U++){let O=U*F-q;R[y]=O*x,R[f]=P*M,R[p]=I,c.push(R.x,R.y,R.z),R[y]=0,R[f]=0,R[p]=S>0?1:-1,u.push(R.x,R.y,R.z),h.push(U/v),h.push(1-C/T),V+=1}}for(let C=0;C<T;C++)for(let P=0;P<v;P++){let U=d+P+k*C,O=d+P+k*(C+1),D=d+(P+1)+k*(C+1),H=d+(P+1)+k*C;a.push(U,O,H),a.push(O,D,H),b+=6}l.addGroup(g,b,z),g+=b,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ia=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Wt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let l=0,a=r-1,c;for(;l<=a;)if(s=Math.floor(l+(a-l)/2),c=n[s]-o,c<0)l=s+1;else if(c>0)a=s-1;else{a=s;break}if(s=a,n[s]===o)return s/(r-1);let u=n[s],d=n[s+1]-u,g=(o-u)/d;return(s+g)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),l=this.getPoint(r),a=e||(o.isVector2?new zt:new K);return a.copy(l).sub(o).normalize(),a}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new K,s=[],r=[],o=[],l=new K,a=new Yt;for(let g=0;g<=t;g++){let m=g/t;s[g]=this.getTangentAt(m,new K)}r[0]=new K,o[0]=new K;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),d<=c&&n.set(0,0,1),l.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],l),o[0].crossVectors(s[0],r[0]);for(let g=1;g<=t;g++){if(r[g]=r[g-1].clone(),o[g]=o[g-1].clone(),l.crossVectors(s[g-1],s[g]),l.length()>Number.EPSILON){l.normalize();let m=Math.acos(ae(s[g-1].dot(s[g]),-1,1));r[g].applyMatrix4(a.makeRotationAxis(l,m))}o[g].crossVectors(s[g],r[g])}if(e===!0){let g=Math.acos(ae(r[0].dot(r[t]),-1,1));g/=t,s[0].dot(l.crossVectors(r[0],r[t]))>0&&(g=-g);for(let m=1;m<=t;m++)r[m].applyMatrix4(a.makeRotationAxis(s[m],g*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function Yc(){let i=0,t=0,e=0,n=0;function s(r,o,l,a){i=r,t=l,e=-3*r+3*o-2*l-a,n=2*r-2*o+l+a}return{initCatmullRom:function(r,o,l,a,c){s(o,l,c*(l-r),c*(a-o))},initNonuniformCatmullRom:function(r,o,l,a,c,u,h){let d=(o-r)/c-(l-r)/(c+u)+(l-o)/u,g=(l-o)/u-(a-o)/(u+h)+(a-l)/h;d*=u,g*=u,s(o,l,d,g)},calc:function(r){let o=r*r,l=o*r;return i+t*r+e*o+n*l}}}var hu=new K,uu=new K,uc=new Yc,dc=new Yc,fc=new Yc,Nr=class extends ia{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new K){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,l=Math.floor(o),a=o-l;this.closed?l+=l>0?0:(Math.floor(Math.abs(l)/r)+1)*r:a===0&&l===r-1&&(l=r-2,a=1);let c,u;this.closed||l>0?c=s[(l-1)%r]:(uu.subVectors(s[0],s[1]).add(s[0]),c=uu);let h=s[l%r],d=s[(l+1)%r];if(this.closed||l+2<r?u=s[(l+2)%r]:(hu.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=hu),this.curveType==="centripetal"||this.curveType==="chordal"){let g=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(h),g),y=Math.pow(h.distanceToSquared(d),g),f=Math.pow(d.distanceToSquared(u),g);y<1e-4&&(y=1),m<1e-4&&(m=y),f<1e-4&&(f=y),uc.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,m,y,f),dc.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,m,y,f),fc.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,m,y,f)}else this.curveType==="catmullrom"&&(uc.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),dc.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),fc.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return n.set(uc.calc(a),dc.calc(a),fc.calc(a)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new K().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var xs=class i extends wn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,l=Math.floor(n),a=Math.floor(s),c=l+1,u=a+1,h=t/l,d=e/a,g=[],m=[],y=[],f=[];for(let p=0;p<u;p++){let x=p*d-o;for(let M=0;M<c;M++){let _=M*h-r;m.push(_,-x,0),y.push(0,0,1),f.push(M/l),f.push(1-p/a)}}for(let p=0;p<a;p++)for(let x=0;x<l;x++){let M=x+c*p,_=x+c*(p+1),w=x+1+c*(p+1),S=x+1+c*p;g.push(M,_,S),g.push(_,w,S)}this.setIndex(g),this.setAttribute("position",new vn(m,3)),this.setAttribute("normal",new vn(y,3)),this.setAttribute("uv",new vn(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var Dr=class i extends wn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:l},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let a=Math.min(o+l,Math.PI),c=0,u=[],h=new K,d=new K,g=[],m=[],y=[],f=[];for(let p=0;p<=n;p++){let x=[],M=p/n,_=o+M*l,w=t*Math.cos(_),S=Math.sqrt(t*t-w*w),v=0;p===0&&o===0?v=.5/e:p===n&&a===Math.PI&&(v=-.5/e);for(let T=0;T<=e;T++){let z=T/e,F=s+z*r;h.x=-S*Math.cos(F),h.y=w,h.z=S*Math.sin(F),m.push(h.x,h.y,h.z),d.copy(h).normalize(),y.push(d.x,d.y,d.z),f.push(z+v,1-M),x.push(c++)}u.push(x)}for(let p=0;p<n;p++)for(let x=0;x<e;x++){let M=u[p][x+1],_=u[p][x],w=u[p+1][x],S=u[p+1][x+1];(p!==0||o>0)&&g.push(M,_,S),(p!==n-1||a<Math.PI)&&g.push(_,w,S)}this.setIndex(g),this.setAttribute("position",new vn(m,3)),this.setAttribute("normal",new vn(y,3)),this.setAttribute("uv",new vn(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function ys(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(du(s))s.isRenderTargetTexture?(Wt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(du(s[0])){let r=[];for(let o=0,l=s.length;o<l;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function dn(i){let t={};for(let e=0;e<i.length;e++){let n=ys(i[e]);for(let s in n)t[s]=n[s]}return t}function du(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function np(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Zc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Qu={clone:ys,merge:dn},ip=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ie=class extends gs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ip,this.fragmentShader=sp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ys(t.uniforms),this.uniformsGroups=np(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new kt().setHex(s.value);break;case"v2":this.uniforms[n].value=new zt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new K().fromArray(s.value);break;case"v4":this.uniforms[n].value=new $t().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Kt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Yt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},sa=class extends Ie{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var ra=class extends gs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=zu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},oa=class extends gs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Xs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Fo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Xi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let l=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let l=e[1];t<l&&(n=2,r=l);for(let a=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let l=n+o>>>1;t<e[l]?o=l:n=l+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},aa=class extends Xi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:mc,endingEnd:mc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,l=s[r],a=s[o];if(l===void 0)switch(this.getSettings_().endingStart){case gc:r=t,l=2*e-n;break;case vc:r=s.length-2,l=e+s[r]-s[r+1];break;default:r=t,l=n}if(a===void 0)switch(this.getSettings_().endingEnd){case gc:o=t,a=2*n-e;break;case vc:o=1,a=n+s[1]-s[0];break;default:o=t-1,a=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-l),this._weightNext=c/(a-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=t*l,c=a-l,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,g=this._weightNext,m=(n-e)/(s-e),y=m*m,f=y*m,p=-d*f+2*d*y-d*m,x=(1+d)*f+(-1.5-2*d)*y+(-.5+d)*m+1,M=(-1-g)*f+(1.5+g)*y+.5*m,_=g*f-g*y;for(let w=0;w!==l;++w)r[w]=p*o[u+w]+x*o[c+w]+M*o[a+w]+_*o[h+w];return r}},la=class extends Xi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=t*l,c=a-l,u=(n-e)/(s-e),h=1-u;for(let d=0;d!==l;++d)r[d]=o[c+d]*h+o[a+d]*u;return r}},ca=class extends Xi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ha=class extends Xi{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=t*l,c=a-l,u=this.inTangents,h=this.outTangents;if(!u||!h){let m=(n-e)/(s-e),y=1-m;for(let f=0;f!==l;++f)r[f]=o[c+f]*y+o[a+f]*m;return r}let d=l*2,g=t-1;for(let m=0;m!==l;++m){let y=o[c+m],f=o[a+m],p=g*d+m*2,x=h[p],M=h[p+1],_=t*d+m*2,w=u[_],S=u[_+1],v=op(n,e,x,w,s);r[m]=td(v,y,M,S,f)}return r}};function td(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function rp(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function op(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let l=td(r,t,e,n,s)-i;if(Math.abs(l)<1e-10)break;let a=rp(r,t,e,n,s);if(Math.abs(a)<1e-10)break;r=Math.max(0,Math.min(1,r-l/a))}return r}var Un=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Xs(e,this.TimeBufferType),this.values=Xs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Xs(t.times,Array),values:Xs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Fo(t.settings)&&(n.settings={inTangents:Xs(t.settings.inTangents,Array),outTangents:Xs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new la(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new aa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ha(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case yr:e=this.InterpolantFactoryMethodDiscrete;break;case Ko:e=this.InterpolantFactoryMethodLinear;break;case zo:e=this.InterpolantFactoryMethodSmooth;break;case pc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Wt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return yr;case this.InterpolantFactoryMethodLinear:return Ko;case this.InterpolantFactoryMethodSmooth:return zo;case this.InterpolantFactoryMethodBezier:return pc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Fo(this.settings)&&(fu(this.settings.inTangents,t),fu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Fo(this.settings)&&(pu(this.settings.inTangents,t),pu(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let l=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*l,o*l)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Vt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Vt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let l=0;l!==r;l++){let a=n[l];if(typeof a=="number"&&isNaN(a)){Vt("KeyframeTrack: Time is not a valid number.",this,l,a),t=!1;break}if(o!==null&&o>a){Vt("KeyframeTrack: Out of order keys.",this,l,a,o),t=!1;break}o=a}if(s!==void 0&&Lf(s))for(let l=0,a=s.length;l!==a;++l){let c=s[l];if(isNaN(c)){Vt("KeyframeTrack: Value is not a valid number.",this,l,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===zo,r=t.length-1,o=1;for(let l=1;l<r;++l){let a=!1,c=t[l],u=t[l+1];if(c!==u&&(l!==1||c!==t[0]))if(s)a=!0;else{let h=l*n,d=h-n,g=h+n;for(let m=0;m!==n;++m){let y=e[h+m];if(y!==e[d+m]||y!==e[g+m]){a=!0;break}}}if(a){if(l!==o){t[o]=t[l];let h=l*n,d=o*n;for(let g=0;g!==n;++g)e[d+g]=e[h+g]}++o}}if(r>0){t[o]=t[r];for(let l=r*n,a=o*n,c=0;c!==n;++c)e[a+c]=e[l+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Fo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function fu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function pu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Un.prototype.ValueTypeName="";Un.prototype.TimeBufferType=Float32Array;Un.prototype.ValueBufferType=Float32Array;Un.prototype.DefaultInterpolation=Ko;var Yi=class extends Un{constructor(t,e,n){super(t,e,n)}};Yi.prototype.ValueTypeName="bool";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=yr;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var ua=class extends Un{constructor(t,e,n,s){super(t,e,n,s)}};ua.prototype.ValueTypeName="color";var da=class extends Un{constructor(t,e,n,s){super(t,e,n,s)}};da.prototype.ValueTypeName="number";var fa=class extends Xi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,a=(n-e)/(s-e),c=t*l;for(let u=c+l;c!==u;c+=4)Vn.slerpFlat(r,0,o,c-l,o,c,a);return r}},Fr=class extends Un{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new fa(this.times,this.values,this.getValueSize(),t)}};Fr.prototype.ValueTypeName="quaternion";Fr.prototype.InterpolantFactoryMethodSmooth=void 0;var Zi=class extends Un{constructor(t,e,n){super(t,e,n)}};Zi.prototype.ValueTypeName="string";Zi.prototype.ValueBufferType=Array;Zi.prototype.DefaultInterpolation=yr;Zi.prototype.InterpolantFactoryMethodLinear=void 0;Zi.prototype.InterpolantFactoryMethodSmooth=void 0;var pa=class extends Un{constructor(t,e,n,s){super(t,e,n,s)}};pa.prototype.ValueTypeName="vector";var ma=class{constructor(t,e,n){let s=this,r=!1,o=0,l=0,a,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){l++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,l),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,l),o===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),a?a(u):u},this.setURLModifier=function(u){return a=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let g=c[h],m=c[h+1];if(g.global&&(g.lastIndex=0),g.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ed=new ma,ga=class{constructor(t){this.manager=t!==void 0?t:ed,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};ga.DEFAULT_MATERIAL_NAME="__DEFAULT";var Uo=new K,Oo=new Vn,ui=new K,Ii=class extends gi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Yt,this.projectionMatrix=new Yt,this.projectionMatrixInverse=new Yt,this.coordinateSystem=Gn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Uo,Oo,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Uo,Oo,ui.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Uo,Oo,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Uo,Oo,ui.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Wi=new K,mu=new zt,gu=new zt,gn=class extends Ii{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Jo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Gl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Jo*2*Math.atan(Math.tan(Gl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Wi.x,Wi.y).multiplyScalar(-t/Wi.z),Wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wi.x,Wi.y).multiplyScalar(-t/Wi.z)}getViewSize(t,e){return this.getViewBounds(t,mu,gu),e.subVectors(gu,mu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Gl*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let a=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/a,e-=o.offsetY*n/c,s*=o.width/a,n*=o.height/c}let l=this.filmOffset;l!==0&&(r+=t*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Ki=class extends Ii{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,l=s+e,a=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,l-=u*this.view.offsetY,a=l-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,l,a,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Ji=class extends wn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Ys=-90,Zs=1,$i=class extends gi{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new gn(Ys,Zs,t,e);s.layers=this.layers,this.add(s);let r=new gn(Ys,Zs,t,e);r.layers=this.layers,this.add(r);let o=new gn(Ys,Zs,t,e);o.layers=this.layers,this.add(o);let l=new gn(Ys,Zs,t,e);l.layers=this.layers,this.add(l);let a=new gn(Ys,Zs,t,e);a.layers=this.layers,this.add(a);let c=new gn(Ys,Zs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,l,a]=e;for(let c of e)this.remove(c);if(t===Gn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),a.up.set(0,1,0),a.lookAt(0,0,-1);else if(t===Sr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),a.up.set(0,-1,0),a.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,l,a,c,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),g=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let f=!1;t.isWebGLRenderer===!0?f=t.state.buffers.depth.getReversed():f=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,3,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,4,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,g),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},va=class extends gn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Kc="\\[\\]\\.:\\/",ap=new RegExp("["+Kc+"]","g"),Jc="[^"+Kc+"]",lp="[^"+Kc.replace("\\.","")+"]",cp=/((?:WC+[\/:])*)/.source.replace("WC",Jc),hp=/(WCOD+)?/.source.replace("WCOD",lp),up=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Jc),dp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Jc),fp=new RegExp("^"+cp+hp+up+dp+"$"),pp=["material","materials","bones","map"],Bo=["__proto__","constructor","prototype"],xc=class{constructor(t,e,n){let s=n||Ee.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ee=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(ap,"")}static parseTrackName(t){let e=fp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);pp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let l=r[o];if(l.name===e||l.uuid===e)return l;let a=n(l.children);if(a)return a}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Wt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Bo.includes(n)||Bo.includes(e.objectIndex)||Bo.includes(s)||Bo.includes(r)){Vt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Vt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Vt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Vt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Vt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Vt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Vt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Vt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;Vt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?l=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let a=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Vt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Vt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Vt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}a=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(a=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(a=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[a],this.setValue=this.SetterByBindingTypeAndVersioning[a][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ee.Composite=xc;Ee.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ee.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ee.prototype.GetterByBindingType=[Ee.prototype._getValue_direct,Ee.prototype._getValue_array,Ee.prototype._getValue_arrayElement,Ee.prototype._getValue_toArray];Ee.prototype.SetterByBindingTypeAndVersioning=[[Ee.prototype._setValue_direct,Ee.prototype._setValue_direct_setNeedsUpdate,Ee.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_array,Ee.prototype._setValue_array_setNeedsUpdate,Ee.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_arrayElement,Ee.prototype._setValue_arrayElement_setNeedsUpdate,Ee.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ee.prototype._setValue_fromArray,Ee.prototype._setValue_fromArray_setNeedsUpdate,Ee.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Xx=new Float32Array(1);var nh=class nh{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};nh.prototype.isMatrix2=!0;var _c=nh;function $c(i,t,e,n){let s=mp(n);switch(e){case kc:return i*t;case ba:return i*t/s.components*s.byteLength;case Ta:return i*t/s.components*s.byteLength;case Qi:return i*t*2/s.components*s.byteLength;case wa:return i*t*2/s.components*s.byteLength;case Hc:return i*t*3/s.components*s.byteLength;case An:return i*t*4/s.components*s.byteLength;case Ea:return i*t*4/s.components*s.byteLength;case zr:case kr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Hr:case Gr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ra:case Pa:return Math.max(i,16)*Math.max(t,8)/4;case Aa:case Ca:return Math.max(i,8)*Math.max(t,8)/2;case Ia:case La:case Da:case Fa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Na:case Vr:case Ua:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Oa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ba:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case za:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ka:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ha:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ga:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Va:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Wa:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case qa:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Xa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ya:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Za:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ka:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ja:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case $a:case ja:case Qa:return Math.ceil(i/4)*Math.ceil(t/4)*16;case tl:case el:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Wr:case nl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function mp(i){switch(i){case _n:case Uc:return{byteLength:1,components:1};case nr:case Oc:case tn:return{byteLength:2,components:1};case Ma:case Sa:return{byteLength:2,components:4};case Oe:case ya:case yn:return{byteLength:4,components:1};case Bc:case zc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Wt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function bd(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function vp(i){let t=new WeakMap;function e(a,c){let u=a.array,h=a.usage,d=u.byteLength,g=i.createBuffer();i.bindBuffer(c,g),i.bufferData(c,u,h),a.onUploadCallback();let m;if(u instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)m=i.HALF_FLOAT;else if(u instanceof Uint16Array)m=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)m=i.SHORT;else if(u instanceof Uint32Array)m=i.UNSIGNED_INT;else if(u instanceof Int32Array)m=i.INT;else if(u instanceof Int8Array)m=i.BYTE;else if(u instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:m,bytesPerElement:u.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,u){let h=c.array,d=c.updateRanges;if(i.bindBuffer(u,a),d.length===0)i.bufferSubData(u,0,h);else{d.sort(s);let g=0;for(let m=1;m<d.length;m++){let y=d[g],f=d[m];f.start<=y.start+y.count+1?y.count=Math.max(y.count,f.start+f.count-y.start):(++g,d[g]=f)}d.length=g+1;for(let m=0,y=d.length;m<y;m++){let f=d[m];i.bufferSubData(u,f.start*h.BYTES_PER_ELEMENT,h,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a,c){return a.start-c.start}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function o(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function l(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let u=t.get(a);if(u===void 0)t.set(a,e(a,c));else if(u.version<a.version){if(u.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,a,c),u.version=a.version}}return{get:r,remove:o,update:l}}var xp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,_p=`#ifdef USE_ALPHAHASH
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
#endif`,yp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Sp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,bp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Tp=`#ifdef USE_AOMAP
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
#endif`,wp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ep=`#ifdef USE_BATCHING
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
#endif`,Ap=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Rp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Cp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Pp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ip=`#ifdef USE_IRIDESCENCE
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
#endif`,Lp=`#ifdef USE_BUMPMAP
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
#endif`,Np=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Dp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Up=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Op=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Bp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,zp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,kp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Hp=`#define PI 3.141592653589793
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
} // validated`,Gp=`vec3 transformedNormal = objectNormal;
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
#endif`,Vp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,qp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Xp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Yp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Kp=`#ifdef USE_ENVMAP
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
#endif`,Jp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,$p=`#ifdef USE_ENVMAP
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
#endif`,jp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qp=`#ifdef USE_ENVMAP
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
#endif`,t0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,e0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,n0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,i0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,s0=`#ifdef USE_GRADIENTMAP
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
}`,r0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,o0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,a0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,l0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,c0=`#ifdef USE_ANISOTROPY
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
#endif`,h0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,u0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,d0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,f0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,p0=`PhysicalMaterial material;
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
#endif`,m0=`uniform sampler2D dfgLUT;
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
}`,g0=`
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
#endif`,v0=`#if defined( RE_IndirectDiffuse )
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
#endif`,x0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_0=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,y0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,S0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,b0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,T0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,w0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,E0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,A0=`#if defined( USE_POINTS_UV )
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
#endif`,R0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,C0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,P0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,I0=`#if defined( USE_MORPHCOLORS )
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
#endif`,L0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N0=`#ifdef USE_MORPHTARGETS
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
#endif`,D0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,F0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,U0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,O0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,B0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,z0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,k0=`#ifdef USE_NORMALMAP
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
#endif`,H0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,G0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,V0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,W0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,X0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Y0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Z0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,K0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,J0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,$0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,j0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Q0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,tm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,em=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,nm=`float getShadowMask() {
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
}`,im=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sm=`#ifdef USE_SKINNING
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
#endif`,rm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,om=`#ifdef USE_SKINNING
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
#endif`,am=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,lm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,cm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,hm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,um=`#ifdef USE_TRANSMISSION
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
#endif`,dm=`#ifdef USE_TRANSMISSION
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
#endif`,fm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,pm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,vm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xm=`uniform sampler2D t2D;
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
}`,_m=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ym=`uniform float backgroundBlurriness;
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
}`,Mm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bm=`#include <common>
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
}`,Tm=`#if DEPTH_PACKING == 3200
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
}`,wm=`#define DISTANCE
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
}`,Em=`#define DISTANCE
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
}`,Am=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Rm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cm=`uniform float scale;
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
}`,Pm=`uniform vec3 diffuse;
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
}`,Im=`#include <common>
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
}`,Lm=`uniform vec3 diffuse;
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
}`,Nm=`#define LAMBERT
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
}`,Dm=`#define LAMBERT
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
}`,Fm=`#define MATCAP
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
}`,Um=`#define MATCAP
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
}`,Om=`#define NORMAL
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
}`,Bm=`#define NORMAL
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
}`,zm=`#define PHONG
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
}`,km=`#define PHONG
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
}`,Hm=`#define STANDARD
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
}`,Gm=`#define STANDARD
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
}`,Vm=`#define TOON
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
}`,Wm=`#define TOON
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
}`,qm=`uniform float size;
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
}`,Xm=`uniform vec3 diffuse;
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
}`,Ym=`#include <common>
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
}`,Zm=`uniform vec3 color;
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
}`,Km=`uniform float rotation;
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
}`,Jm=`uniform vec3 diffuse;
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
}`,ne={alphahash_fragment:xp,alphahash_pars_fragment:_p,alphamap_fragment:yp,alphamap_pars_fragment:Mp,alphatest_fragment:Sp,alphatest_pars_fragment:bp,aomap_fragment:Tp,aomap_pars_fragment:wp,batching_pars_vertex:Ep,batching_vertex:Ap,begin_vertex:Rp,beginnormal_vertex:Cp,bsdfs:Pp,iridescence_fragment:Ip,bumpmap_pars_fragment:Lp,clipping_planes_fragment:Np,clipping_planes_pars_fragment:Dp,clipping_planes_pars_vertex:Fp,clipping_planes_vertex:Up,color_fragment:Op,color_pars_fragment:Bp,color_pars_vertex:zp,color_vertex:kp,common:Hp,defaultnormal_vertex:Gp,displacementmap_pars_vertex:Vp,displacementmap_vertex:Wp,emissivemap_fragment:qp,emissivemap_pars_fragment:Xp,colorspace_fragment:Yp,colorspace_pars_fragment:Zp,envmap_fragment:Kp,envmap_common_pars_fragment:Jp,envmap_pars_fragment:$p,envmap_pars_vertex:jp,envmap_physical_pars_fragment:c0,envmap_vertex:Qp,fog_vertex:t0,fog_pars_vertex:e0,fog_fragment:n0,fog_pars_fragment:i0,gradientmap_pars_fragment:s0,lightmap_pars_fragment:r0,lights_lambert_fragment:o0,lights_lambert_pars_fragment:a0,lights_pars_begin:l0,lights_toon_fragment:h0,lights_toon_pars_fragment:u0,lights_phong_fragment:d0,lights_phong_pars_fragment:f0,lights_physical_fragment:p0,lights_physical_pars_fragment:m0,lights_fragment_begin:g0,lights_fragment_maps:v0,lights_fragment_end:x0,lightprobes_pars_fragment:_0,logdepthbuf_fragment:y0,logdepthbuf_pars_fragment:M0,logdepthbuf_pars_vertex:S0,logdepthbuf_vertex:b0,map_fragment:T0,map_pars_fragment:w0,map_particle_fragment:E0,map_particle_pars_fragment:A0,metalnessmap_fragment:R0,metalnessmap_pars_fragment:C0,morphinstance_vertex:P0,morphcolor_vertex:I0,morphnormal_vertex:L0,morphtarget_pars_vertex:N0,morphtarget_vertex:D0,normal_fragment_begin:F0,normal_fragment_maps:U0,normal_pars_fragment:O0,normal_pars_vertex:B0,normal_vertex:z0,normalmap_pars_fragment:k0,clearcoat_normal_fragment_begin:H0,clearcoat_normal_fragment_maps:G0,clearcoat_pars_fragment:V0,iridescence_pars_fragment:W0,opaque_fragment:q0,packing:X0,premultiplied_alpha_fragment:Y0,project_vertex:Z0,dithering_fragment:K0,dithering_pars_fragment:J0,roughnessmap_fragment:$0,roughnessmap_pars_fragment:j0,shadowmap_pars_fragment:Q0,shadowmap_pars_vertex:tm,shadowmap_vertex:em,shadowmask_pars_fragment:nm,skinbase_vertex:im,skinning_pars_vertex:sm,skinning_vertex:rm,skinnormal_vertex:om,specularmap_fragment:am,specularmap_pars_fragment:lm,tonemapping_fragment:cm,tonemapping_pars_fragment:hm,transmission_fragment:um,transmission_pars_fragment:dm,uv_pars_fragment:fm,uv_pars_vertex:pm,uv_vertex:mm,worldpos_vertex:gm,background_vert:vm,background_frag:xm,backgroundCube_vert:_m,backgroundCube_frag:ym,cube_vert:Mm,cube_frag:Sm,depth_vert:bm,depth_frag:Tm,distance_vert:wm,distance_frag:Em,equirect_vert:Am,equirect_frag:Rm,linedashed_vert:Cm,linedashed_frag:Pm,meshbasic_vert:Im,meshbasic_frag:Lm,meshlambert_vert:Nm,meshlambert_frag:Dm,meshmatcap_vert:Fm,meshmatcap_frag:Um,meshnormal_vert:Om,meshnormal_frag:Bm,meshphong_vert:zm,meshphong_frag:km,meshphysical_vert:Hm,meshphysical_frag:Gm,meshtoon_vert:Vm,meshtoon_frag:Wm,points_vert:qm,points_frag:Xm,shadow_vert:Ym,shadow_frag:Zm,sprite_vert:Km,sprite_frag:Jm},Ms=class extends Le{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Pr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new qi(5,5,5),r=new Ie({name:"CubemapFromEquirect",uniforms:ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qe,blending:Li});r.uniforms.tEquirect.value=e;let o=new Nt(s,r),l=e.minFilter;return e.minFilter===un&&(e.minFilter=_e),new $i(1,10,this).update(t,o),e.minFilter=l,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},ol=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new $i(1,10,null),this._boxMesh=new Nt(new qi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Di||t.mapping===ji?(this._cubemapMaterial===null&&(this._cubemapMaterial=id(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=nd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=id(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function al(i,t,e){return new Ms(i,{minFilter:un,generateMipmaps:t,type:tn,colorSpace:ms,depthBuffer:e})}function sr(i,t,e){return new Ie({name:i,uniforms:t,vertexShader:ne.cube_vert,fragmentShader:e,side:Qe,blending:Li,depthTest:!1,depthWrite:!1})}function nd(i){return sr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function id(i){return sr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var $m=256,sd=256,jm=512,rh=class{constructor(t){this._cubeMapGenerator=new ol(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(il(6/r),16),$m),l=Math.min(2*o,sd),a=2/l,c=2/o,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-a*a/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=al(o,!1,!1),n.texture.minFilter=_e);let h=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Qm());let d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/l),d.sourceSize.value=l,d.radius.value=o>16?Math.ceil(4*u/a):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Di||t.mapping===ji?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(il(s),sd),jm);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=al(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Qm(){return sr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var wt={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},bi={basic:{uniforms:dn([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.fog]),vertexShader:ne.meshbasic_vert,fragmentShader:ne.meshbasic_frag},lambert:{uniforms:dn([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,wt.lights,{emissive:{value:new kt(0)},envMapIntensity:{value:1}}]),vertexShader:ne.meshlambert_vert,fragmentShader:ne.meshlambert_frag},phong:{uniforms:dn([wt.common,wt.specularmap,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,wt.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ne.meshphong_vert,fragmentShader:ne.meshphong_frag},standard:{uniforms:dn([wt.common,wt.envmap,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.roughnessmap,wt.metalnessmap,wt.fog,wt.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag},toon:{uniforms:dn([wt.common,wt.aomap,wt.lightmap,wt.emissivemap,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.gradientmap,wt.fog,wt.lights,{emissive:{value:new kt(0)}}]),vertexShader:ne.meshtoon_vert,fragmentShader:ne.meshtoon_frag},matcap:{uniforms:dn([wt.common,wt.bumpmap,wt.normalmap,wt.displacementmap,wt.fog,{matcap:{value:null}}]),vertexShader:ne.meshmatcap_vert,fragmentShader:ne.meshmatcap_frag},points:{uniforms:dn([wt.points,wt.fog]),vertexShader:ne.points_vert,fragmentShader:ne.points_frag},dashed:{uniforms:dn([wt.common,wt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ne.linedashed_vert,fragmentShader:ne.linedashed_frag},depth:{uniforms:dn([wt.common,wt.displacementmap]),vertexShader:ne.depth_vert,fragmentShader:ne.depth_frag},normal:{uniforms:dn([wt.common,wt.bumpmap,wt.normalmap,wt.displacementmap,{opacity:{value:1}}]),vertexShader:ne.meshnormal_vert,fragmentShader:ne.meshnormal_frag},sprite:{uniforms:dn([wt.sprite,wt.fog]),vertexShader:ne.sprite_vert,fragmentShader:ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ne.background_vert,fragmentShader:ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:ne.backgroundCube_vert,fragmentShader:ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ne.cube_vert,fragmentShader:ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ne.equirect_vert,fragmentShader:ne.equirect_frag},distance:{uniforms:dn([wt.common,wt.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ne.distance_vert,fragmentShader:ne.distance_frag},shadow:{uniforms:dn([wt.lights,wt.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:ne.shadow_vert,fragmentShader:ne.shadow_frag}};bi.physical={uniforms:dn([bi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Kt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag};var sl={r:0,b:0,g:0},tg=new Yt,Td=new Kt;Td.set(-1,0,0,0,1,0,0,0,1);function eg(i,t,e,n,s,r){let o=new kt(0),l=s===!0?0:1,a,c,u=null,h=0,d=null,g=new WeakMap,m=null;function y(w){let S=w.isScene===!0?w.background:null;if(S&&S.isTexture){let v=S.mapping;(v===Di||v===ji||v===Or||v===Br)&&w.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=f(w):S=t.get(S)}return S}function f(w){let S=w.background,v=g.get(w);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},g.set(w,v));let T=w.backgroundBlurriness;if(v.texture!==S||v.version!==S.pmremVersion||v.blurriness!==T){let z=S.image;if(!(z&&(S.isCubeTexture===!0?z.length===6&&z.includes(void 0)===!1:z.height>0)))return null;m===null&&(m=new rh(i)),v.renderTarget=m.fromTexture(S,T,v.renderTarget),v.texture!==S&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),S.addEventListener("dispose",v.onTextureDispose),v.texture=S),v.version=S.pmremVersion,v.blurriness=T}return v.renderTarget.texture}function p(w){let S=!1,v=y(w);v===null?M(o,l):v&&v.isColor&&(M(v,1),S=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(w,S){let v=y(S);v&&v.isCubeTexture?(c===void 0&&(c=new Nt(new qi(1,1,1),new Ie({name:"BackgroundCubeMaterial",uniforms:ys(bi.backgroundCube.uniforms),vertexShader:bi.backgroundCube.vertexShader,fragmentShader:bi.backgroundCube.fragmentShader,side:Qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,z,F){this.matrixWorld.copyPosition(F.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(tg.makeRotationFromEuler(S.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Td),c.material.toneMapped=oe.getTransfer(v.colorSpace)!==xe,(u!==v||h!==v.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=v,h=v.version,d=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(a===void 0&&(a=new Nt(new xs(2,2),new Ie({name:"BackgroundMaterial",uniforms:ys(bi.background.uniforms),vertexShader:bi.background.vertexShader,fragmentShader:bi.background.fragmentShader,side:yi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),a.geometry.deleteAttribute("normal"),Object.defineProperty(a.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(a)),a.material.uniforms.t2D.value=v,a.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,a.material.toneMapped=oe.getTransfer(v.colorSpace)!==xe,v.matrixAutoUpdate===!0&&v.updateMatrix(),a.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||h!==v.version||d!==i.toneMapping)&&(a.material.needsUpdate=!0,u=v,h=v.version,d=i.toneMapping),a.layers.enableAll(),w.unshift(a,a.geometry,a.material,0,0,null))}function M(w,S){w.getRGB(sl,Zc(i)),e.buffers.color.setClear(sl.r,sl.g,sl.b,S,r)}function _(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),a!==void 0&&(a.geometry.dispose(),a.material.dispose(),a=void 0),g=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return o},setClearColor:function(w,S=1){o.set(w),l=S,M(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(w){l=w,M(o,l)},render:p,addToRenderList:x,dispose:_}}function ng(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function l(G,q,N,I,k){let X=!1,V=h(G,I,N,q);r!==V&&(r=V,c(r.object)),X=g(G,I,N,k),X&&m(G,I,N,k),k!==null&&t.update(k,i.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,_(G,q,N,I),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function a(){return i.createVertexArray()}function c(G){return i.bindVertexArray(G)}function u(G){return i.deleteVertexArray(G)}function h(G,q,N,I){let k=I.wireframe===!0,X=n[q.id];X===void 0&&(X={},n[q.id]=X);let V=G.isInstancedMesh===!0?G.id:0,b=X[V];b===void 0&&(b={},X[V]=b);let R=b[N.id];R===void 0&&(R={},b[N.id]=R);let C=R[k];return C===void 0&&(C=d(a()),R[k]=C),C}function d(G){let q=[],N=[],I=[];for(let k=0;k<e;k++)q[k]=0,N[k]=0,I[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:q,enabledAttributes:N,attributeDivisors:I,object:G,attributes:{},index:null}}function g(G,q,N,I){let k=r.attributes,X=q.attributes,V=0,b=N.getAttributes();for(let R in b)if(b[R].location>=0){let P=k[R],U=X[R];if(U===void 0&&(R==="instanceMatrix"&&G.instanceMatrix&&(U=G.instanceMatrix),R==="instanceColor"&&G.instanceColor&&(U=G.instanceColor)),P===void 0||P.attribute!==U||U&&P.data!==U.data)return!0;V++}return r.attributesNum!==V||r.index!==I}function m(G,q,N,I){let k={},X=q.attributes,V=0,b=N.getAttributes();for(let R in b)if(b[R].location>=0){let P=X[R];P===void 0&&(R==="instanceMatrix"&&G.instanceMatrix&&(P=G.instanceMatrix),R==="instanceColor"&&G.instanceColor&&(P=G.instanceColor));let U={};U.attribute=P,P&&P.data&&(U.data=P.data),k[R]=U,V++}r.attributes=k,r.attributesNum=V,r.index=I}function y(){let G=r.newAttributes;for(let q=0,N=G.length;q<N;q++)G[q]=0}function f(G){p(G,0)}function p(G,q){let N=r.newAttributes,I=r.enabledAttributes,k=r.attributeDivisors;N[G]=1,I[G]===0&&(i.enableVertexAttribArray(G),I[G]=1),k[G]!==q&&(i.vertexAttribDivisor(G,q),k[G]=q)}function x(){let G=r.newAttributes,q=r.enabledAttributes;for(let N=0,I=q.length;N<I;N++)q[N]!==G[N]&&(i.disableVertexAttribArray(N),q[N]=0)}function M(G,q,N,I,k,X,V){V===!0?i.vertexAttribIPointer(G,q,N,k,X):i.vertexAttribPointer(G,q,N,I,k,X)}function _(G,q,N,I){y();let k=I.attributes,X=N.getAttributes(),V=q.defaultAttributeValues;for(let b in X){let R=X[b];if(R.location>=0){let C=k[b];if(C===void 0&&(b==="instanceMatrix"&&G.instanceMatrix&&(C=G.instanceMatrix),b==="instanceColor"&&G.instanceColor&&(C=G.instanceColor)),C!==void 0){let P=C.normalized,U=C.itemSize,O=t.get(C);if(O===void 0)continue;let D=O.buffer,H=O.type,J=O.bytesPerElement,Q=H===i.INT||H===i.UNSIGNED_INT||C.gpuType===ya;if(C.isInterleavedBufferAttribute){let Z=C.data,et=Z.isInterleavedBuffer===!0?Z.stride:Z.itemSize,at=C.offset;if(Z.isInstancedInterleavedBuffer||Z.isInstancedBufferAttribute){for(let ot=0;ot<R.locationSize;ot++)p(R.location+ot,Z.meshPerAttribute);G.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let ot=0;ot<R.locationSize;ot++)f(R.location+ot);i.bindBuffer(i.ARRAY_BUFFER,D);for(let ot=0;ot<R.locationSize;ot++)M(R.location+ot,U/R.locationSize,H,P,et*J,(at+U/R.locationSize*ot)*J,Q)}else{if(C.isInstancedBufferAttribute){for(let Z=0;Z<R.locationSize;Z++)p(R.location+Z,C.meshPerAttribute);G.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=C.meshPerAttribute*C.count)}else for(let Z=0;Z<R.locationSize;Z++)f(R.location+Z);i.bindBuffer(i.ARRAY_BUFFER,D);for(let Z=0;Z<R.locationSize;Z++)M(R.location+Z,U/R.locationSize,H,P,U*J,U/R.locationSize*Z*J,Q)}}else if(V!==void 0){let P=V[b];if(P!==void 0)switch(P.length){case 2:i.vertexAttrib2fv(R.location,P);break;case 3:i.vertexAttrib3fv(R.location,P);break;case 4:i.vertexAttrib4fv(R.location,P);break;default:i.vertexAttrib1fv(R.location,P)}}}}x()}function w(){z();for(let G in n){let q=n[G];for(let N in q){let I=q[N];for(let k in I){let X=I[k];for(let V in X)u(X[V].object),delete X[V];delete I[k]}}delete n[G]}}function S(G){if(n[G.id]===void 0)return;let q=n[G.id];for(let N in q){let I=q[N];for(let k in I){let X=I[k];for(let V in X)u(X[V].object),delete X[V];delete I[k]}}delete n[G.id]}function v(G){for(let q in n){let N=n[q];for(let I in N){let k=N[I];if(k[G.id]===void 0)continue;let X=k[G.id];for(let V in X)u(X[V].object),delete X[V];delete k[G.id]}}}function T(G){for(let q in n){let N=n[q],I=G.isInstancedMesh===!0?G.id:0,k=N[I];if(k!==void 0){for(let X in k){let V=k[X];for(let b in V)u(V[b].object),delete V[b];delete k[X]}delete N[I],Object.keys(N).length===0&&delete n[q]}}}function z(){F(),o=!0,r!==s&&(r=s,c(r.object))}function F(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:z,resetDefaultState:F,dispose:w,releaseStatesOfGeometry:S,releaseStatesOfObject:T,releaseStatesOfProgram:v,initAttributes:y,enableAttribute:f,disableUnusedAttributes:x}}function ig(i,t,e){let n;function s(a){n=a}function r(a,c){i.drawArrays(n,a,c),e.update(c,n,1)}function o(a,c,u){u!==0&&(i.drawArraysInstanced(n,a,c,u),e.update(c,n,u))}function l(a,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,a,0,c,0,u);let d=0;for(let g=0;g<u;g++)d+=c[g];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=l}function sg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(v){return!(v!==An&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(v){let T=v===tn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==_n&&v!==yn&&!T&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function a(v){if(v==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=a(c);u!==c&&(Wt("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&Wt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&Wt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),f=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:a,textureFormatReadable:o,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:g,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:f,maxAttributes:p,maxVertexUniforms:x,maxVaryings:M,maxFragmentUniforms:_,maxSamples:w,samples:S}}function rg(i){let t=this,e=null,n=0,s=!1,r=!1,o=new ni,l=new Kt,a={value:null,needsUpdate:!1};this.uniform=a,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let g=h.length!==0||d||n!==0||s;return s=d,n=h.length,g},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,g){let m=h.clippingPlanes,y=h.clipIntersection,f=h.clipShadows,p=i.get(h);if(!s||m===null||m.length===0||r&&!f)r?u(null):c();else{let x=r?0:n,M=x*4,_=p.clippingState||null;a.value=_,_=u(m,d,M,g);for(let w=0;w!==M;++w)_[w]=e[w];p.clippingState=_,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){a.value!==e&&(a.value=e,a.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,d,g,m){let y=h!==null?h.length:0,f=null;if(y!==0){if(f=a.value,m!==!0||f===null){let p=g+y*4,x=d.matrixWorldInverse;l.getNormalMatrix(x),(f===null||f.length<p)&&(f=new Float32Array(p));for(let M=0,_=g;M!==y;++M,_+=4)o.copy(h[M]).applyMatrix4(x,l),o.normal.toArray(f,_),f[_+3]=o.constant}a.value=f,a.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,f}}var rd=256,og=3,ag=20,wd=256,Ed=16,lg=3,cg=new K,hg=new kt,ll=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ol(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:l=cg}=r,a=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let h=a.autoClear,d=a.autoClearColor,g=a.autoClearDepth,m=a.autoClearStencil,y=t.background;a.autoClear=!0,a.autoClearColor=!0,a.autoClearDepth=!0,a.autoClearStencil=!0,y===null&&(t.background=a.getClearColor(hg));let f=new $i(n,s,u);return f.position.copy(l),f.update(a,t),a.autoClear=h,a.autoClearColor=d,a.autoClearDepth=g,a.autoClearStencil=m,t.background=y,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(rd,il(t))}_fromTexture(t,e){t.mapping===Di||t.mapping===ji?this._setSize(t.image.length===0?rd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=al(t,!1,!1),n=Math.log2(t)-og;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=al(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=ug(),this._integrationMaterial=dg());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Ed);for(let o=0;o<=n;o++){let l=i.lodToRoughness(o,n);if(o>n-lg)r.roughness.value=l,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let a=l>0?Math.log2(e)+.5*Math.log2(6/(wd*Math.pow(l,4)))+.5:0;s.roughness.value=l,s.lodBias.value=a,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=fg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function ug(){return sr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wd}u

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
	`)}function dg(){return sr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ed}},`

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
	`)}function fg(){return sr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ag}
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
	`)}function pg(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,g=!1){return d==null?null:g?o(d):r(d)}function r(d){if(d&&d.isTexture){let g=d.mapping;if(g===Or||g===Br)if(t.has(d)){let m=t.get(d).texture;return l(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let y=new Ms(m.height);return y.fromEquirectangularTexture(i,d),t.set(d,y),d.addEventListener("dispose",c),l(y.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let g=d.mapping,m=g===Or||g===Br,y=g===Di||g===ji;if(m||y){let f=e.get(d),p=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new ll(i)),f=m?n.fromEquirectangular(d,f):n.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),f.texture;if(f!==void 0)return f.texture;{let x=d.image;return m&&x&&x.height>0||y&&x&&a(x)?(n===null&&(n=new ll(i)),f=m?n.fromEquirectangular(d):n.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),d.addEventListener("dispose",u),f.texture):null}}}return d}function l(d,g){return g===Or?d.mapping=Di:g===Br&&(d.mapping=ji),d}function a(d){let g=0,m=6;for(let y=0;y<m;y++)d[y]!==void 0&&g++;return g===m}function c(d){let g=d.target;g.removeEventListener("dispose",c);let m=t.get(g);m!==void 0&&(t.delete(g),m.dispose())}function u(d){let g=d.target;g.removeEventListener("dispose",u);let m=e.get(g);m!==void 0&&(e.delete(g),m.dispose())}function h(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function mg(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&di("WebGLRenderer: "+n+" extension not supported."),s}}}function gg(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(m=>delete s[m]);function l(m){a(m.target)}function a(m){m.index!==null&&t.remove(m.index);for(let f in m.attributes)t.remove(m.attributes[f]);m.removeEventListener("dispose",l),delete s[m.id],o.unregister(m);let y=r.get(m);y&&(t.remove(y),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,y){return s[y.id]!==void 0||(y.addEventListener("dispose",l),s[y.id]=new WeakRef(y),o.register(y,y.id,y),e.memory.geometries++),y}function u(m){let y=m.attributes;for(let f in y)t.update(y[f],i.ARRAY_BUFFER)}function h(m){let y=m.index,f=m.attributes.position,p=0;if(f===void 0)return;let x=y!==null?y.count:f.count-1,M=f.count>=65535?Rr:Ar,_=new M(Math.ceil(x/3)*6,1),w=_.array;if(y!==null){let v=y.array;p=y.version;for(let T=0,z=0;T<x;T+=3){let F=v[T+0],G=v[T+1],q=v[T+2];w[z++]=F,w[z++]=G,w[z++]=G,w[z++]=q,w[z++]=q,w[z++]=F}}else{p=f.version;for(let v=0,T=0;v<x;v+=3){let z=v+0,F=v+1,G=v+2;w[T++]=z,w[T++]=F,w[T++]=F,w[T++]=G,w[T++]=G,w[T++]=z}}_.version=p;let S=r.get(m);S&&t.remove(S),r.set(m,_)}function d(m){let y=r.get(m);if(y){let f=m.index;f!==null&&y.version<f.version&&h(m)}else h(m);return r.get(m)}function g(){for(let m in s){let y=s[m].deref();y!==void 0&&a(y)}}return{get:c,update:u,getWireframeAttribute:d,dispose:g}}function vg(i,t,e){let n;function s(h){n=h}let r,o;function l(h){r=h.type,o=h.bytesPerElement}function a(h,d){i.drawElements(n,d,r,h*o),e.update(d,n,1)}function c(h,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,h*o,g),e.update(d,n,g))}function u(h,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,g);let y=0;for(let f=0;f<g;f++)y+=d[f];e.update(y,n,1)}this.setMode=s,this.setIndex=l,this.render=a,this.renderInstances=c,this.renderMultiDraw=u}function xg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,l){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=l*(r/3);break;case i.LINES:e.lines+=l*(r/2);break;case i.LINE_STRIP:e.lines+=l*(r-1);break;case i.LINE_LOOP:e.lines+=l*r;break;case i.POINTS:e.points+=l*r;break;default:Vt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function _g(i,t,e){let n=new WeakMap,s=new $t;function r(o,l,a){let c=o.morphTargetInfluences,u=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(l);if(d===void 0||d.count!==h){let z=function(){v.dispose(),n.delete(l),l.removeEventListener("dispose",z)};d!==void 0&&d.texture.dispose();let g=l.morphAttributes.position!==void 0,m=l.morphAttributes.normal!==void 0,y=l.morphAttributes.color!==void 0,f=l.morphAttributes.position||[],p=l.morphAttributes.normal||[],x=l.morphAttributes.color||[],M=0;g===!0&&(M=1),m===!0&&(M=2),y===!0&&(M=3);let _=l.attributes.position.count*M,w=1;_>t.maxTextureSize&&(w=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let S=new Float32Array(_*w*4*h),v=new Tr(S,_,w,h);v.type=yn,v.needsUpdate=!0;let T=M*4;for(let F=0;F<h;F++){let G=f[F],q=p[F],N=x[F],I=_*w*4*F;for(let k=0;k<G.count;k++){let X=k*T;g===!0&&(s.fromBufferAttribute(G,k),S[I+X+0]=s.x,S[I+X+1]=s.y,S[I+X+2]=s.z,S[I+X+3]=0),m===!0&&(s.fromBufferAttribute(q,k),S[I+X+4]=s.x,S[I+X+5]=s.y,S[I+X+6]=s.z,S[I+X+7]=0),y===!0&&(s.fromBufferAttribute(N,k),S[I+X+8]=s.x,S[I+X+9]=s.y,S[I+X+10]=s.z,S[I+X+11]=N.itemSize===4?s.w:1)}}d={count:h,texture:v,size:new zt(_,w)},n.set(l,d),l.addEventListener("dispose",z)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)a.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let y=0;y<c.length;y++)g+=c[y];let m=l.morphTargetsRelative?1:1-g;a.getUniforms().setValue(i,"morphTargetBaseInfluence",m),a.getUniforms().setValue(i,"morphTargetInfluences",c)}a.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),a.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function yg(i,t,e,n,s){let r=new WeakMap;function o(c){let u=s.render.frame,h=c.geometry,d=t.get(c,h);if(r.get(d)!==u&&(t.update(d),r.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),r.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let g=c.skeleton;r.get(g)!==u&&(g.update(),r.set(g,u))}return d}function l(){r=new WeakMap}function a(c){let u=c.target;u.removeEventListener("dispose",a),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:l}}var Mg={[Ac]:"LINEAR_TONE_MAPPING",[Rc]:"REINHARD_TONE_MAPPING",[Cc]:"CINEON_TONE_MAPPING",[Pc]:"ACES_FILMIC_TONE_MAPPING",[Lc]:"AGX_TONE_MAPPING",[Nc]:"NEUTRAL_TONE_MAPPING",[Ic]:"CUSTOM_TONE_MAPPING"};function Sg(i,t,e,n,s,r){let o=new Le(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),l=null,a=null,c=null,u=new wn;u.setAttribute("position",new vn([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new vn([0,2,0,0,2,0],2));let h=new sa({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Nt(u,h),g=new Ki(-1,1,1,-1,0,1),m=null,y=null,f=!1,p,x=null,M=[],_=!1,w=performance.now();this.setSize=function(S,v){o.setSize(S,v),l!==null&&l.setSize(S,v),a!==null&&a.setSize(S,v);for(let T=0;T<M.length;T++){let z=M[T];z.setSize&&z.setSize(S,v)}},this.setEffects=function(S){M=S,_=M.length>0&&M[0].isRenderPass===!0;let v=o.width,T=o.height;M.length>0&&l===null&&(l=new Le(v,T,{type:tn,depthBuffer:!1,stencilBuffer:!1}),a=new Le(v,T,{type:tn,depthBuffer:!1,stencilBuffer:!1}));let z=s===!0&&M.some(F=>F.needsDepthTexture===!0);z!==(o.depthTexture!==null)&&(z===!0&&c===null&&(c=new Xe(v,T),r===!0&&(c.format=Mi,c.type=_s)),o.dispose(),o.depthTexture=z?c:null,o.resolveDepthBuffer=z,o.storeMultisampledDepthBuffer=z);for(let F=0;F<M.length;F++){let G=M[F];G.setSize&&G.setSize(v,T),z&&G.needsDepthTexture===!0&&G.setDepthTexture&&G.setDepthTexture(c)}},this.begin=function(S,v){if(f||S.toneMapping===Wn&&M.length===0)return!1;if(x=v,v!==null){let T=v.width,z=v.height;(o.width!==T||o.height!==z)&&this.setSize(T,z)}return _===!1&&S.setRenderTarget(o),p=S.toneMapping,S.toneMapping=Wn,!0},this.hasRenderPass=function(){return _},this.end=function(S){S.toneMapping=p,f=!0;let v=performance.now(),T=(v-w)/1e3;w=v;let z=o,F=l;for(let G=0;G<M.length;G++){let q=M[G];q.enabled!==!1&&(q.render(S,F,z,T),q.needsSwap!==!1&&(z=F,F=F===l?a:l))}if(m!==S.outputColorSpace||y!==S.toneMapping){m=S.outputColorSpace,y=S.toneMapping,h.defines={},oe.getTransfer(m)===xe&&(h.defines.SRGB_TRANSFER="");let G=Mg[y];G&&(h.defines[G]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=z.texture,S.setRenderTarget(x),S.render(d,g),x=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){o.dispose(),l!==null&&l.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),u.dispose(),h.dispose()}}var Ad=new xn,Rd=new Xe(1,1),Cd=new Ir(1),Pd=new Tr,Id=new Qo,Ld=new Pr,od=[],ad=[],ld=new Float32Array(16),cd=new Float32Array(9),hd=new Float32Array(4);function rr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=od[s];if(r===void 0&&(r=new Float32Array(s),od[s]=r),t!==0){n.toArray(r,0);for(let o=1,l=0;o!==t;++o)l+=e,i[o].toArray(r,l)}return r}function Ye(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ze(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function hl(i,t){let e=ad[t];e===void 0&&(e=new Int32Array(t),ad[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function bg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Tg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2fv(this.addr,t),Ze(e,t)}}function wg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ye(e,t))return;i.uniform3fv(this.addr,t),Ze(e,t)}}function Eg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4fv(this.addr,t),Ze(e,t)}}function Ag(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,n))return;hd.set(n),i.uniformMatrix2fv(this.addr,!1,hd),Ze(e,n)}}function Rg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,n))return;cd.set(n),i.uniformMatrix3fv(this.addr,!1,cd),Ze(e,n)}}function Cg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,n))return;ld.set(n),i.uniformMatrix4fv(this.addr,!1,ld),Ze(e,n)}}function Pg(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Ig(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2iv(this.addr,t),Ze(e,t)}}function Lg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3iv(this.addr,t),Ze(e,t)}}function Ng(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4iv(this.addr,t),Ze(e,t)}}function Dg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Fg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2uiv(this.addr,t),Ze(e,t)}}function Ug(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3uiv(this.addr,t),Ze(e,t)}}function Og(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4uiv(this.addr,t),Ze(e,t)}}function ul(i){return i.version===0&&(i.compareFunction=Wc,i.needsUpdate=!0),i}function Bg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=ul(Rd):r=Ad,e.setTexture2D(t||r,s)}function zg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Id,s)}function kg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=ul(Cd):r=Ld,e.setTextureCube(t||r,s)}function Hg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Pd,s)}function Gg(i){switch(i){case 5126:return bg;case 35664:return Tg;case 35665:return wg;case 35666:return Eg;case 35674:return Ag;case 35675:return Rg;case 35676:return Cg;case 5124:case 35670:return Pg;case 35667:case 35671:return Ig;case 35668:case 35672:return Lg;case 35669:case 35673:return Ng;case 5125:return Dg;case 36294:return Fg;case 36295:return Ug;case 36296:return Og;case 35678:case 36198:case 36298:case 36306:case 35682:return Bg;case 35679:case 36299:case 36307:return zg;case 35680:case 36300:case 36308:case 36293:return kg;case 36289:case 36303:case 36311:case 36292:return Hg}}function Vg(i,t){i.uniform1fv(this.addr,t)}function Wg(i,t){let e=rr(t,this.size,2);i.uniform2fv(this.addr,e)}function qg(i,t){let e=rr(t,this.size,3);i.uniform3fv(this.addr,e)}function Xg(i,t){let e=rr(t,this.size,4);i.uniform4fv(this.addr,e)}function Yg(i,t){let e=rr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Zg(i,t){let e=rr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Kg(i,t){let e=rr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Jg(i,t){i.uniform1iv(this.addr,t)}function $g(i,t){i.uniform2iv(this.addr,t)}function jg(i,t){i.uniform3iv(this.addr,t)}function Qg(i,t){i.uniform4iv(this.addr,t)}function tv(i,t){i.uniform1uiv(this.addr,t)}function ev(i,t){i.uniform2uiv(this.addr,t)}function nv(i,t){i.uniform3uiv(this.addr,t)}function iv(i,t){i.uniform4uiv(this.addr,t)}function sv(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=ul(Rd):o=Ad;for(let l=0;l!==s;++l)e.setTexture2D(t[l]||o,r[l])}function rv(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Id,r[o])}function ov(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=ul(Cd):o=Ld;for(let l=0;l!==s;++l)e.setTextureCube(t[l]||o,r[l])}function av(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Pd,r[o])}function lv(i){switch(i){case 5126:return Vg;case 35664:return Wg;case 35665:return qg;case 35666:return Xg;case 35674:return Yg;case 35675:return Zg;case 35676:return Kg;case 5124:case 35670:return Jg;case 35667:case 35671:return $g;case 35668:case 35672:return jg;case 35669:case 35673:return Qg;case 5125:return tv;case 36294:return ev;case 36295:return nv;case 36296:return iv;case 35678:case 36198:case 36298:case 36306:case 35682:return sv;case 35679:case 36299:case 36307:return rv;case 35680:case 36300:case 36308:case 36293:return ov;case 36289:case 36303:case 36311:case 36292:return av}}var oh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Gg(e.type)}},ah=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=lv(e.type)}},lh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let l=s[r];l.setValue(t,e[l.id],n)}}},ih=/(\w+)(\])?(\[|\.)?/g;function ud(i,t){i.seq.push(t),i.map[t.id]=t}function cv(i,t,e){let n=i.name,s=n.length;for(ih.lastIndex=0;;){let r=ih.exec(n),o=ih.lastIndex,l=r[1],a=r[2]==="]",c=r[3];if(a&&(l=l|0),c===void 0||c==="["&&o+2===s){ud(e,c===void 0?new oh(l,i,t):new ah(l,i,t));break}else{let h=e.map[l];h===void 0&&(h=new lh(l),ud(e,h)),e=h}}}var ir=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let l=t.getActiveUniform(e,o),a=t.getUniformLocation(e,l.name);cv(l,a,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let l=e[r],a=n[l.id];a.needsUpdate!==!1&&l.setValue(t,a.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function dd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var hv=37297,uv=0;function dv(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let l=o+1;n.push(`${l===t?">":" "} ${l}: ${e[o]}`)}return n.join(`
`)}var fd=new Kt;function fv(i){oe._getMatrix(fd,oe.workingColorSpace,i);let t=`mat3( ${fd.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case Mr:return[t,"LinearTransferOETF"];case xe:return[t,"sRGBTransferOETF"];default:return Wt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function pd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let l=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+dv(i.getShaderSource(t),l)}else return r}function pv(i,t){let e=fv(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var mv={[Ac]:"Linear",[Rc]:"Reinhard",[Cc]:"Cineon",[Pc]:"ACESFilmic",[Lc]:"AgX",[Nc]:"Neutral",[Ic]:"Custom"};function gv(i,t){let e=mv[t];return e===void 0?(Wt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var rl=new K;function vv(){oe.getLuminanceCoefficients(rl);let i=rl.x.toFixed(4),t=rl.y.toFixed(4),e=rl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Kr).join(`
`)}function _v(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function yv(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:l}}return e}function Kr(i){return i!==""}function md(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function gd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Mv=/^[ \t]*#include +<([\w\d./]+)>/gm;function ch(i){return i.replace(Mv,Sv)}function Sv(i,t){let e=ne[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ch(e)}var bv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vd(i){return i.replace(bv,Tv)}function Tv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xd(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var wv={[Ur]:"SHADOWMAP_TYPE_PCF",[tr]:"SHADOWMAP_TYPE_VSM"};function Ev(i){return wv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Av={[ji]:"ENVMAP_MODE_REFRACTION"};function Rv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Av[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Cv={[Ec]:"ENVMAP_BLENDING_MULTIPLY",[Uu]:"ENVMAP_BLENDING_MIX",[Ou]:"ENVMAP_BLENDING_ADD"};function Pv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Cv[i.combine]||"ENVMAP_BLENDING_NONE"}function Iv(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,l=e.fragmentShader,a=Ev(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Rv(e),h=Pv(e),d=xv(e),g=_v(r),m=s.createProgram(),y,f,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Kr).join(`
`),y.length>0&&(y+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Kr).join(`
`),f.length>0&&(f+=`
`)):(y=[xd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+a:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Kr).join(`
`),f=[xd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+a:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Wn?"#define TONE_MAPPING":"",e.toneMapping!==Wn?ne.tonemapping_pars_fragment:"",e.toneMapping!==Wn?gv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ne.colorspace_pars_fragment,pv("linearToOutputTexel",e.outputColorSpace),vv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Kr).join(`
`)),o=ch(o),o=md(o,e),o=gd(o,e),l=ch(l),l=md(l,e),l=gd(l,e),o=vd(o),l=vd(l),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,f=["#define varying in",e.glslVersion===Xr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Xr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let x=p+y+o,M=p+f+l,_=dd(s,s.VERTEX_SHADER,x),w=dd(s,s.FRAGMENT_SHADER,M);s.attachShader(m,_),s.attachShader(m,w),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function S(F){if(i.debug.checkShaderErrors){let G=s.getProgramInfoLog(m)||"",q=s.getShaderInfoLog(_)||"",N=s.getShaderInfoLog(w)||"",I=G.trim(),k=q.trim(),X=N.trim(),V=!0,b=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,_,w);else{let R=pd(s,_,"vertex"),C=pd(s,w,"fragment");Vt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+F.name+`
Material Type: `+F.type+`

Program Info Log: `+I+`
`+R+`
`+C)}else I!==""?Wt("WebGLProgram: Program Info Log:",I):(k===""||X==="")&&(b=!1);b&&(F.diagnostics={runnable:V,programLog:I,vertexShader:{log:k,prefix:y},fragmentShader:{log:X,prefix:f}})}s.deleteShader(_),s.deleteShader(w),v=new ir(s,m),T=yv(s,m)}let v;this.getUniforms=function(){return v===void 0&&S(this),v};let T;this.getAttributes=function(){return T===void 0&&S(this),T};let z=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return z===!1&&(z=s.getProgramParameter(m,hv)),z},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=uv++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=_,this.fragmentShader=w,this}var Lv=0,hh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new uh(t),e.set(t,n)),n}},uh=class{constructor(t){this.id=Lv++,this.code=t,this.usedTimes=0}};function Nv(i){return i===Qi||i===Vr||i===Wr}function Dv(i,t,e,n,s,r){let o=new wr,l=new hh,a=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return a.add(v),v===0?"uv":`uv${v}`}function m(v,T,z,F,G,q){let N=F.fog,I=G.geometry,k=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?F.environment:null,X=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,V=t.get(v.envMap||k,X),b=d[v.type],R=n.precision;v.precision!==null&&(R=n.getMaxPrecision(v.precision),R!==v.precision&&Wt("WebGLProgram.getParameters:",v.precision,"not supported, using",R,"instead."));let C=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,P=C!==void 0?C.length:0,U=0;I.morphAttributes.position!==void 0&&(U=1),I.morphAttributes.normal!==void 0&&(U=2),I.morphAttributes.color!==void 0&&(U=3);let O,D,H,J;if(b){let Tt=bi[b];O=Tt.vertexShader,D=Tt.fragmentShader}else{O=v.vertexShader,D=v.fragmentShader;let Tt=l.getVertexShaderStage(v),ee=l.getFragmentShaderStage(v);l.update(v,Tt,ee),H=Tt.id,J=ee.id}let Q=i.getRenderTarget(),Z=i.state.buffers.depth.getReversed(),et=G.isInstancedMesh===!0,at=G.isBatchedMesh===!0,ot=!!v.map,Et=!!v.matcap,Rt=!!V,St=Rt&&V.isPMREMTexture===!0,Zt=!!v.aoMap,Xt=!!v.lightMap,de=!!v.bumpMap&&v.wireframe===!1,le=!!v.normalMap,Ut=!!v.displacementMap,se=!!v.emissiveMap,ve=!!v.metalnessMap,Ke=!!v.roughnessMap,Pn=v.anisotropy>0,Y=v.clearcoat>0,kn=v.diffuseRoughness>0,Ce=v.dispersion>0,Pe=v.retroreflectivity>0,vt=v.iridescence>0,We=v.sheen>0,Ht=v.transmission>0,Jt=Pn&&!!v.anisotropyMap,L=Y&&!!v.clearcoatMap,E=Y&&!!v.clearcoatNormalMap,$=Y&&!!v.clearcoatRoughnessMap,ct=kn&&!!v.diffuseRoughnessMap,lt=vt&&!!v.iridescenceMap,mt=vt&&!!v.iridescenceThicknessMap,xt=We&&!!v.sheenColorMap,st=We&&!!v.sheenRoughnessMap,rt=!!v.specularMap,gt=!!v.specularColorMap,Ct=!!v.specularIntensityMap,B=Ht&&!!v.transmissionMap,it=Ht&&!!v.thicknessMap,ht=!!v.gradientMap,dt=!!v.alphaMap,Mt=v.alphaTest>0,bt=!!v.alphaHash,Gt=!!v.extensions,ut=Wn;v.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(ut=i.toneMapping);let te=St?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Dt={shaderID:b,shaderType:v.type,shaderName:v.name,vertexShader:O,fragmentShader:D,defines:v.defines,customVertexShaderID:H,customFragmentShaderID:J,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:R,batching:at,batchingColor:at&&G._colorsTexture!==null,instancing:et,instancingColor:et&&G.instanceColor!==null,instancingMorph:et&&G.morphTexture!==null,outputColorSpace:Q===null?i.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:oe.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:ot,matcap:Et,envMap:Rt,envMapMode:Rt&&V.mapping,envMapPMREM:St,envMapMaxLod:St?te.length-1:null,envMapSize:St?te[0].width:null,aoMap:Zt,lightMap:Xt,bumpMap:de,normalMap:le,displacementMap:Ut,emissiveMap:se,normalMapObjectSpace:le&&v.normalMapType===ku,normalMapTangentSpace:le&&v.normalMapType===Gc,packedNormalMap:le&&v.normalMapType===Gc&&Nv(v.normalMap.format),metalnessMap:ve,roughnessMap:Ke,anisotropy:Pn,anisotropyMap:Jt,clearcoat:Y,clearcoatMap:L,clearcoatNormalMap:E,clearcoatRoughnessMap:$,diffuseRoughness:kn,diffuseRoughnessMap:ct,dispersion:Ce,retroreflection:Pe,iridescence:vt,iridescenceMap:lt,iridescenceThicknessMap:mt,sheen:We,sheenColorMap:xt,sheenRoughnessMap:st,specularMap:rt,specularColorMap:gt,specularIntensityMap:Ct,transmission:Ht,transmissionMap:B,thicknessMap:it,gradientMap:ht,opaque:v.transparent===!1&&v.blending===er&&v.alphaToCoverage===!1,alphaMap:dt,alphaTest:Mt,alphaHash:bt,combine:v.combine,mapUv:ot&&g(v.map.channel),aoMapUv:Zt&&g(v.aoMap.channel),lightMapUv:Xt&&g(v.lightMap.channel),bumpMapUv:de&&g(v.bumpMap.channel),normalMapUv:le&&g(v.normalMap.channel),displacementMapUv:Ut&&g(v.displacementMap.channel),emissiveMapUv:se&&g(v.emissiveMap.channel),metalnessMapUv:ve&&g(v.metalnessMap.channel),roughnessMapUv:Ke&&g(v.roughnessMap.channel),anisotropyMapUv:Jt&&g(v.anisotropyMap.channel),clearcoatMapUv:L&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:E&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:$&&g(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ct&&g(v.diffuseRoughnessMap.channel),iridescenceMapUv:lt&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:mt&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:st&&g(v.sheenRoughnessMap.channel),specularMapUv:rt&&g(v.specularMap.channel),specularColorMapUv:gt&&g(v.specularColorMap.channel),specularIntensityMapUv:Ct&&g(v.specularIntensityMap.channel),transmissionMapUv:B&&g(v.transmissionMap.channel),thicknessMapUv:it&&g(v.thicknessMap.channel),alphaMapUv:dt&&g(v.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(le||Pn),vertexNormals:!!I.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:G.isPoints===!0&&!!I.attributes.uv&&(ot||dt),fog:!!N,useFog:v.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||I.attributes.normal===void 0&&le===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Z,skinning:G.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:P,morphTextureStride:U,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbeGrids:q.filter(Tt=>Tt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&z.length>0,shadowMapType:i.shadowMap.type,toneMapping:ut,decodeVideoTexture:ot&&v.map.isVideoTexture===!0&&oe.getTransfer(v.map.colorSpace)===xe,decodeVideoTextureEmissive:se&&v.emissiveMap.isVideoTexture===!0&&oe.getTransfer(v.emissiveMap.colorSpace)===xe,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Ne,flipSided:v.side===Qe,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Gt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Gt&&v.extensions.multiDraw===!0||at)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Dt.vertexUv1s=a.has(1),Dt.vertexUv2s=a.has(2),Dt.vertexUv3s=a.has(3),a.clear(),Dt}function y(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let z in v.defines)T.push(z),T.push(v.defines[z]);return v.isRawShaderMaterial===!1&&(f(T,v),p(T,v)),T.push(v.customProgramCacheKey),T.join()}function f(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapPMREM),v.push(T.envMapMaxLod),v.push(T.envMapSize),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.diffuseRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.numSunLights),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numSunLightShadows),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbeGrids),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function p(v,T){o.disableAll(),T.instancing&&o.enable(0),T.instancingColor&&o.enable(1),T.instancingMorph&&o.enable(2),T.matcap&&o.enable(3),T.envMap&&o.enable(4),T.normalMapObjectSpace&&o.enable(5),T.normalMapTangentSpace&&o.enable(6),T.clearcoat&&o.enable(7),T.iridescence&&o.enable(8),T.alphaTest&&o.enable(9),T.vertexColors&&o.enable(10),T.vertexAlphas&&o.enable(11),T.vertexUv1s&&o.enable(12),T.vertexUv2s&&o.enable(13),T.vertexUv3s&&o.enable(14),T.vertexTangents&&o.enable(15),T.anisotropy&&o.enable(16),T.alphaHash&&o.enable(17),T.batching&&o.enable(18),T.dispersion&&o.enable(19),T.retroreflection&&o.enable(24),T.diffuseRoughness&&o.enable(25),T.batchingColor&&o.enable(20),T.gradientMap&&o.enable(21),T.packedNormalMap&&o.enable(22),T.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.reversedDepthBuffer&&o.enable(4),T.skinning&&o.enable(5),T.morphTargets&&o.enable(6),T.morphNormals&&o.enable(7),T.morphColors&&o.enable(8),T.premultipliedAlpha&&o.enable(9),T.shadowMapEnabled&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),T.decodeVideoTextureEmissive&&o.enable(20),T.alphaToCoverage&&o.enable(21),T.numLightProbeGrids>0&&o.enable(22),T.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function x(v){let T=d[v.type],z;if(T){let F=bi[T];z=Qu.clone(F.uniforms)}else z=v.uniforms;return z}function M(v,T){let z=u.get(T);return z!==void 0?++z.usedTimes:(z=new Iv(i,T,v,s),c.push(z),u.set(T,z)),z}function _(v){if(--v.usedTimes===0){let T=c.indexOf(v);c[T]=c[c.length-1],c.pop(),u.delete(v.cacheKey),v.destroy()}}function w(v){l.remove(v)}function S(){l.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:x,acquireProgram:M,releaseProgram:_,releaseShaderCache:w,programs:c,dispose:S}}function Fv(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let l=i.get(o);return l===void 0&&(l={},i.set(o,l)),l}function n(o){i.delete(o)}function s(o,l,a){i.get(o)[l]=a}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Uv(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function _d(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function yd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d){let g=0;return d.isInstancedMesh&&(g+=2),d.isSkinnedMesh&&(g+=1),g}function l(d,g,m,y,f,p){let x=i[t];return x===void 0?(x={id:d.id,object:d,geometry:g,material:m,materialVariant:o(d),groupOrder:y,renderOrder:d.renderOrder,z:f,group:p},i[t]=x):(x.id=d.id,x.object=d,x.geometry=g,x.material=m,x.materialVariant=o(d),x.groupOrder=y,x.renderOrder=d.renderOrder,x.z=f,x.group=p),t++,x}function a(d,g,m,y,f,p,x){x.reversedDepth===!0&&(f=-f);let M=l(d,g,m,y,f,p);m.transmission>0?n.push(M):m.transparent===!0?s.push(M):e.push(M)}function c(d,g,m,y,f,p){let x=l(d,g,m,y,f,p);m.transmission>0?n.unshift(x):m.transparent===!0?s.unshift(x):e.unshift(x)}function u(d,g){e.length>1&&e.sort(d||Uv),n.length>1&&n.sort(g||_d),s.length>1&&s.sort(g||_d)}function h(){for(let d=t,g=i.length;d<g;d++){let m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:u}}function Ov(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new yd,i.set(n,[o])):s>=r.length?(o=new yd,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Bv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new K,color:new kt};break;case"SpotLight":e={position:new K,direction:new K,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new K,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new K,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new K,halfWidth:new K,halfHeight:new K};break}return i[t.id]=e,e}}}function zv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var kv=0;function Hv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Gv(i){let t=new Bv,e=zv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new K,r=new Yt,o=new Yt;function l(c){let u=0,h=0,d=0,g=0,m=0,y=0,f=0,p=0,x=0,M=0,_=0,w=0,S=0,v=0,T=0,z=0;c.sort(Hv);for(let G=0,q=c.length;G<q;G++){let N=c[G],I=N.color,k=N.intensity,X=N.distance,V=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Qi?V=N.shadow.map.texture:V=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)u+=I.r*k,h+=I.g*k,d+=I.b*k;else if(N.isSunLight){let b=t.get(N);if(b.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let R=N.shadow,C=e.get(N);C.shadowIntensity=R.intensity,C.shadowBias=R.bias,C.shadowNormalBias=R.normalBias,C.shadowRadius=R.radius,C.shadowMapSize.copy(R.mapSize).multiply(R.getFrameExtents()),n.sunShadow[m]=C,n.sunShadowMap[m]=V;let P=R.getViewportCount();for(let U=0;U<P;U++)n.sunShadowMatrix[y+U]=R.getMatrix(U),n.sunShadowCascade[y+U]=R._cascadeData[U];y+=P,m++}n.sun[g]=b,g++}else if(N.isDirectionalLight){let b=t.get(N);if(b.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let R=N.shadow,C=e.get(N);C.shadowIntensity=R.intensity,C.shadowBias=R.bias,C.shadowNormalBias=R.normalBias,C.shadowRadius=R.radius,C.shadowMapSize=R.mapSize,n.directionalShadow[f]=C,n.directionalShadowMap[f]=V,n.directionalShadowMatrix[f]=N.shadow.matrix,w++}n.directional[f]=b,f++}else if(N.isSpotLight){let b=t.get(N);b.position.setFromMatrixPosition(N.matrixWorld),b.color.copy(I).multiplyScalar(k),b.distance=X,b.coneCos=Math.cos(N.angle),b.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),b.decay=N.decay,n.spot[x]=b;let R=N.shadow;if(N.map&&(n.spotLightMap[T]=N.map,T++,R.updateMatrices(N),N.castShadow&&z++),n.spotLightMatrix[x]=R.matrix,N.castShadow){let C=e.get(N);C.shadowIntensity=R.intensity,C.shadowBias=R.bias,C.shadowNormalBias=R.normalBias,C.shadowRadius=R.radius,C.shadowMapSize=R.mapSize,n.spotShadow[x]=C,n.spotShadowMap[x]=V,v++}x++}else if(N.isRectAreaLight){let b=t.get(N);b.color.copy(I).multiplyScalar(k),b.halfWidth.set(N.width*.5,0,0),b.halfHeight.set(0,N.height*.5,0),n.rectArea[M]=b,M++}else if(N.isPointLight){let b=t.get(N);if(b.color.copy(N.color).multiplyScalar(N.intensity),b.distance=N.distance,b.decay=N.decay,N.castShadow){let R=N.shadow,C=e.get(N);C.shadowIntensity=R.intensity,C.shadowBias=R.bias,C.shadowNormalBias=R.normalBias,C.shadowRadius=R.radius,C.shadowMapSize=R.mapSize,C.shadowCameraNear=R.camera.near,C.shadowCameraFar=R.camera.far,n.pointShadow[p]=C,n.pointShadowMap[p]=V,n.pointShadowMatrix[p]=N.shadow.matrix,S++}n.point[p]=b,p++}else if(N.isHemisphereLight){let b=t.get(N);b.skyColor.copy(N.color).multiplyScalar(k),b.groundColor.copy(N.groundColor).multiplyScalar(k),n.hemi[_]=b,_++}}M>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=wt.LTC_FLOAT_1,n.rectAreaLTC2=wt.LTC_FLOAT_2):(n.rectAreaLTC1=wt.LTC_HALF_1,n.rectAreaLTC2=wt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let F=n.hash;(F.sunLength!==g||F.directionalLength!==f||F.pointLength!==p||F.spotLength!==x||F.rectAreaLength!==M||F.hemiLength!==_||F.numSunShadows!==m||F.numDirectionalShadows!==w||F.numPointShadows!==S||F.numSpotShadows!==v||F.numSpotMaps!==T)&&(n.sun.length=g,n.directional.length=f,n.spot.length=x,n.rectArea.length=M,n.point.length=p,n.hemi.length=_,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+T-z,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=z,F.sunLength=g,F.directionalLength=f,F.pointLength=p,F.spotLength=x,F.rectAreaLength=M,F.hemiLength=_,F.numSunShadows=m,F.numDirectionalShadows=w,F.numPointShadows=S,F.numSpotShadows=v,F.numSpotMaps=T,n.version=kv++)}function a(c,u){let h=0,d=0,g=0,m=0,y=0,f=0,p=u.matrixWorldInverse;for(let x=0,M=c.length;x<M;x++){let _=c[x];if(_.isSunLight){let w=n.sun[h];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(p),h++}else if(_.isDirectionalLight){let w=n.directional[d];w.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),d++}else if(_.isSpotLight){let w=n.spot[m];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),m++}else if(_.isRectAreaLight){let w=n.rectArea[y];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(p),o.identity(),r.copy(_.matrixWorld),r.premultiply(p),o.extractRotation(r),w.halfWidth.set(_.width*.5,0,0),w.halfHeight.set(0,_.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),y++}else if(_.isPointLight){let w=n.point[g];w.position.setFromMatrixPosition(_.matrixWorld),w.position.applyMatrix4(p),g++}else if(_.isHemisphereLight){let w=n.hemi[f];w.direction.setFromMatrixPosition(_.matrixWorld),w.direction.transformDirection(p),f++}}}return{setup:l,setupView:a,state:n}}function Md(i){let t=new Gv(i),e=[],n=[],s=[];function r(h){u.camera=h,e.length=0,n.length=0,s.length=0}function o(h){h.isLightProbeGrid?s.push(h):e.push(h)}function l(h){n.push(h)}function a(){t.setup(e),s.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){t.setupView(e,h)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:a,setupLightsView:c,pushLight:o,pushShadow:l}}function Vv(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),l;return o===void 0?(l=new Md(i),t.set(s,[l])):r>=o.length?(l=new Md(i),o.push(l)):l=o[r],l}function n(){t=new WeakMap}return{get:e,dispose:n}}var Wv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,qv=`uniform sampler2D shadow_pass;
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
}`,Xv=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],Yv=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],Sd=new Yt,Zr=new K,sh=new K;function Zv(i,t,e){let n=new vs,s=new zt,r=new zt,o=new $t,l=new ra,a=new oa,c={},u=e.maxTextureSize,h={[yi]:Qe,[Qe]:yi,[Ne]:Ne},d=new Ie({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new zt},radius:{value:4}},vertexShader:Wv,fragmentShader:qv}),g=d.clone();g.defines.HORIZONTAL_PASS=1;let m=new wn;m.setAttribute("position",new Ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Nt(m,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ur;let p=this.type;this.render=function(S,v,T){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||S.length===0)return;this.type===_u&&(Wt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ur);let z=i.getRenderTarget(),F=i.getActiveCubeFace(),G=i.getActiveMipmapLevel(),q=i.state;q.setBlending(Li),q.buffers.depth.getReversed()===!0?q.buffers.color.setClear(0,0,0,0):q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let N=p!==this.type;N&&v.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(k=>k.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,k=S.length;I<k;I++){let X=S[I],V=X.shadow;if(V===void 0){Wt("WebGLShadowMap:",X,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let b=V.getFrameExtents();s.multiply(b),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/b.x),s.x=r.x*b.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/b.y),s.y=r.y*b.y,V.mapSize.y=r.y));let R=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=R,V.map===null||N===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===tr){if(X.isPointLight){Wt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Le(s.x,s.y,{format:Qi,type:tn,minFilter:_e,magFilter:_e,generateMipmaps:!1}),V.map.texture.name=X.name+".shadowMap",V.map.depthTexture=new Xe(s.x,s.y,yn),V.map.depthTexture.name=X.name+".shadowMapDepth",V.map.depthTexture.format=fi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=he,V.map.depthTexture.magFilter=he}else X.isPointLight?(V.map=new Ms(s.x),V.map.depthTexture=new Ir(s.x,Oe)):(V.map=new Le(s.x,s.y),V.map.depthTexture=new Xe(s.x,s.y,Oe)),V.map.depthTexture.name=X.name+".shadowMap",V.map.depthTexture.format=fi,this.type===Ur?(V.map.depthTexture.compareFunction=R?Vc:si,V.map.depthTexture.minFilter=_e,V.map.depthTexture.magFilter=_e):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=he,V.map.depthTexture.magFilter=he);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let C=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();X.isPointLight!==!0&&V.updateMatrices(X,T);let P=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:T.layers;for(let U=0;U<C;U++){let O=V.getCamera(U);if(X.isPointLight){let D=V.camera,H=V.matrix,J=X.distance||D.far;J!==D.far&&(D.far=J,D.updateProjectionMatrix()),Zr.setFromMatrixPosition(X.matrixWorld),D.position.copy(Zr),sh.copy(D.position),sh.add(Xv[U]),D.up.copy(Yv[U]),D.lookAt(sh),D.updateMatrixWorld(),H.makeTranslation(-Zr.x,-Zr.y,-Zr.z),Sd.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Sd,D.coordinateSystem,D.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,U),i.clear();else{U===0&&(i.setRenderTarget(V.map),i.clear());let D=V.getViewport(U);o.set(r.x*D.x,r.y*D.y,r.x*D.z,r.y*D.w),q.viewport(o)}n=V.getFrustum(U),_(v,T,O,X,P,this.type)}V.isPointLightShadow!==!0&&this.type===tr&&x(V,T),V.needsUpdate=!1}p=this.type,f.needsUpdate=!1,i.setRenderTarget(z,F,G)};function x(S,v){let T=t.update(y);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,g.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,g.needsUpdate=!0),S.mapPass===null?S.mapPass=new Le(s.x,s.y,{format:Qi,type:tn}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),d.uniforms.shadow_pass.value=S.map.depthTexture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(v,null,T,d,y,null),g.uniforms.shadow_pass.value=S.mapPass.texture,g.uniforms.resolution.value.set(S.map.width,S.map.height),g.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(v,null,T,g,y,null)}function M(S,v,T,z){let F=null,G=T.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(G!==void 0)F=G;else if(F=T.isPointLight===!0?a:l,i.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let q=F.uuid,N=v.uuid,I=c[q];I===void 0&&(I={},c[q]=I);let k=I[N];k===void 0&&(k=F.clone(),I[N]=k,v.addEventListener("dispose",w)),F=k}if(F.visible=v.visible,F.wireframe=v.wireframe,z===tr?F.side=v.shadowSide!==null?v.shadowSide:v.side:F.side=v.shadowSide!==null?v.shadowSide:h[v.side],F.alphaMap=v.alphaMap,F.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,F.map=v.map,F.clipShadows=v.clipShadows,F.clippingPlanes=v.clippingPlanes,F.clipIntersection=v.clipIntersection,F.displacementMap=v.displacementMap,F.displacementScale=v.displacementScale,F.displacementBias=v.displacementBias,F.wireframeLinewidth=v.wireframeLinewidth,F.linewidth=v.linewidth,T.isPointLight===!0&&F.isMeshDistanceMaterial===!0){let q=i.properties.get(F);q.light=T}return F}function _(S,v,T,z,F,G){if(S.visible===!1)return;if(S.layers.test(F)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&G===tr)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,S.matrixWorld);let I=t.update(S),k=S.material;if(Array.isArray(k)){let X=I.groups;for(let V=0,b=X.length;V<b;V++){let R=X[V],C=k[R.materialIndex];if(C&&C.visible){let P=M(S,C,z,G);S.onBeforeShadow(i,S,v,T,I,P,R),i.renderBufferDirect(T,null,I,P,S,R),S.onAfterShadow(i,S,v,T,I,P,R)}}}else if(k.visible){let X=M(S,k,z,G);S.onBeforeShadow(i,S,v,T,I,X,null),i.renderBufferDirect(T,null,I,X,S,null),S.onAfterShadow(i,S,v,T,I,X,null)}}let N=S.children;for(let I=0,k=N.length;I<k;I++)_(N[I],v,T,z,F,G)}function w(S){S.target.removeEventListener("dispose",w);for(let T in c){let z=c[T],F=S.target.uuid;F in z&&(z[F].dispose(),delete z[F])}}}function Kv(i,t){function e(){let B=!1,it=new $t,ht=null,dt=new $t(0,0,0,0);return{setMask:function(Mt){ht!==Mt&&!B&&(i.colorMask(Mt,Mt,Mt,Mt),ht=Mt)},setLocked:function(Mt){B=Mt},setClear:function(Mt,bt,Gt,ut,te){te===!0&&(Mt*=ut,bt*=ut,Gt*=ut),it.set(Mt,bt,Gt,ut),dt.equals(it)===!1&&(i.clearColor(Mt,bt,Gt,ut),dt.copy(it))},reset:function(){B=!1,ht=null,dt.set(-1,0,0,0)}}}function n(){let B=!1,it=!1,ht=null,dt=null,Mt=null;return{setReversed:function(bt){if(it!==bt){let Gt=t.get("EXT_clip_control");bt?Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.ZERO_TO_ONE_EXT):Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.NEGATIVE_ONE_TO_ONE_EXT),it=bt;let ut=Mt;Mt=null,this.setClear(ut)}},getReversed:function(){return it},setTest:function(bt){bt?Z(i.DEPTH_TEST):et(i.DEPTH_TEST)},setMask:function(bt){ht!==bt&&!B&&(i.depthMask(bt),ht=bt)},setFunc:function(bt){if(it&&(bt=$u[bt]),dt!==bt){switch(bt){case Ho:i.depthFunc(i.NEVER);break;case Go:i.depthFunc(i.ALWAYS);break;case Vo:i.depthFunc(i.LESS);break;case Js:i.depthFunc(i.LEQUAL);break;case Wo:i.depthFunc(i.EQUAL);break;case qo:i.depthFunc(i.GEQUAL);break;case Xo:i.depthFunc(i.GREATER);break;case Yo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}dt=bt}},setLocked:function(bt){B=bt},setClear:function(bt){Mt!==bt&&(Mt=bt,it&&(bt=1-bt),i.clearDepth(bt))},reset:function(){B=!1,ht=null,dt=null,Mt=null,it=!1}}}function s(){let B=!1,it=null,ht=null,dt=null,Mt=null,bt=null,Gt=null,ut=null,te=null;return{setTest:function(Dt){B||(Dt?Z(i.STENCIL_TEST):et(i.STENCIL_TEST))},setMask:function(Dt){it!==Dt&&!B&&(i.stencilMask(Dt),it=Dt)},setFunc:function(Dt,Tt,ee){(ht!==Dt||dt!==Tt||Mt!==ee)&&(i.stencilFunc(Dt,Tt,ee),ht=Dt,dt=Tt,Mt=ee)},setOp:function(Dt,Tt,ee){(bt!==Dt||Gt!==Tt||ut!==ee)&&(i.stencilOp(Dt,Tt,ee),bt=Dt,Gt=Tt,ut=ee)},setLocked:function(Dt){B=Dt},setClear:function(Dt){te!==Dt&&(i.clearStencil(Dt),te=Dt)},reset:function(){B=!1,it=null,ht=null,dt=null,Mt=null,bt=null,Gt=null,ut=null,te=null}}}let r=new e,o=new n,l=new s,a={},c=new WeakMap,u={},h={},d={},g=new WeakMap,m=[],y=null,f=!1,p=null,x=null,M=null,_=null,w=null,S=null,v=null,T=new kt(0,0,0),z=0,F=!1,G=null,q=null,N=null,I=null,k=null,X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,b=0,R=i.getParameter(i.VERSION);R.indexOf("WebGL")!==-1?(b=parseFloat(/^WebGL (\d)/.exec(R)[1]),V=b>=1):R.indexOf("OpenGL ES")!==-1&&(b=parseFloat(/^OpenGL ES (\d)/.exec(R)[1]),V=b>=2);let C=null,P={},U=i.getParameter(i.SCISSOR_BOX),O=i.getParameter(i.VIEWPORT),D=new $t().fromArray(U),H=new $t().fromArray(O);function J(B,it,ht,dt){let Mt=new Uint8Array(4),bt=i.createTexture();i.bindTexture(B,bt),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Gt=0;Gt<ht;Gt++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(it,0,i.RGBA,1,1,dt,0,i.RGBA,i.UNSIGNED_BYTE,Mt):i.texImage2D(it+Gt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Mt);return bt}let Q={};Q[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),Q[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Q[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Q[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),l.setClear(0),Z(i.DEPTH_TEST),o.setFunc(Js),le(!1),Ut(yc),Z(i.CULL_FACE),Xt(Li);function Z(B){u[B]!==!0&&(i.enable(B),u[B]=!0)}function et(B){u[B]!==!1&&(i.disable(B),u[B]=!1)}function at(B,it){return B===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===it&&d[i.READ_FRAMEBUFFER]===it?!1:(i.bindFramebuffer(i.FRAMEBUFFER,it),d[i.DRAW_FRAMEBUFFER]=it,d[i.READ_FRAMEBUFFER]=it,!0):d[B]===it?!1:(i.bindFramebuffer(B,it),d[B]=it,!0)}function ot(B){return B===i.FRAMEBUFFER&&(B=i.DRAW_FRAMEBUFFER),d[B]||null}function Et(B,it){let ht=m,dt=!1;if(B){ht=g.get(it),ht===void 0&&(ht=[],g.set(it,ht));let Mt=B.textures;if(ht.length!==Mt.length||ht[0]!==i.COLOR_ATTACHMENT0){for(let bt=0,Gt=Mt.length;bt<Gt;bt++)ht[bt]=i.COLOR_ATTACHMENT0+bt;ht.length=Mt.length,dt=!0}}else ht[0]!==i.BACK&&(ht[0]=i.BACK,dt=!0);dt&&i.drawBuffers(ht)}function Rt(B){return y!==B?(i.useProgram(B),y=B,!0):!1}let St={[Ni]:i.FUNC_ADD,[yu]:i.FUNC_SUBTRACT,[Mu]:i.FUNC_REVERSE_SUBTRACT};St[Su]=i.MIN,St[bu]=i.MAX;let Zt={[Tu]:i.ZERO,[On]:i.ONE,[wu]:i.SRC_COLOR,[Tc]:i.SRC_ALPHA,[Iu]:i.SRC_ALPHA_SATURATE,[Cu]:i.DST_COLOR,[Au]:i.DST_ALPHA,[Eu]:i.ONE_MINUS_SRC_COLOR,[wc]:i.ONE_MINUS_SRC_ALPHA,[Pu]:i.ONE_MINUS_DST_COLOR,[Ru]:i.ONE_MINUS_DST_ALPHA,[Lu]:i.CONSTANT_COLOR,[Nu]:i.ONE_MINUS_CONSTANT_COLOR,[Du]:i.CONSTANT_ALPHA,[Fu]:i.ONE_MINUS_CONSTANT_ALPHA};function Xt(B,it,ht,dt,Mt,bt,Gt,ut,te,Dt){if(B===Li){f===!0&&(et(i.BLEND),f=!1);return}if(f===!1&&(Z(i.BLEND),f=!0),B!==ii){if(B!==p||Dt!==F){if((x!==Ni||w!==Ni)&&(i.blendEquation(i.FUNC_ADD),x=Ni,w=Ni),Dt)switch(B){case er:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mc:i.blendFunc(i.ONE,i.ONE);break;case Sc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Vt("WebGLState: Invalid blending: ",B);break}else switch(B){case er:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Sc:Vt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case bc:Vt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Vt("WebGLState: Invalid blending: ",B);break}M=null,_=null,S=null,v=null,T.set(0,0,0),z=0,p=B,F=Dt}return}Mt=Mt||it,bt=bt||ht,Gt=Gt||dt,(it!==x||Mt!==w)&&(i.blendEquationSeparate(St[it],St[Mt]),x=it,w=Mt),(ht!==M||dt!==_||bt!==S||Gt!==v)&&(i.blendFuncSeparate(Zt[ht],Zt[dt],Zt[bt],Zt[Gt]),M=ht,_=dt,S=bt,v=Gt),(ut.equals(T)===!1||te!==z)&&(i.blendColor(ut.r,ut.g,ut.b,te),T.copy(ut),z=te),p=B,F=!1}function de(B,it){B.side===Ne?et(i.CULL_FACE):Z(i.CULL_FACE);let ht=B.side===Qe;it&&(ht=!ht),le(ht),B.blending===er&&B.transparent===!1?Xt(Li):Xt(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),o.setFunc(B.depthFunc),o.setTest(B.depthTest),o.setMask(B.depthWrite),r.setMask(B.colorWrite);let dt=B.stencilWrite;l.setTest(dt),dt&&(l.setMask(B.stencilWriteMask),l.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),l.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),ve(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?Z(i.SAMPLE_ALPHA_TO_COVERAGE):et(i.SAMPLE_ALPHA_TO_COVERAGE)}function le(B){G!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),G=B)}function Ut(B){B!==vu?(Z(i.CULL_FACE),B!==q&&(B===yc?i.cullFace(i.BACK):B===xu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):et(i.CULL_FACE),q=B}function se(B){B!==N&&(V&&i.lineWidth(B),N=B)}function ve(B,it,ht){B?(Z(i.POLYGON_OFFSET_FILL),(I!==it||k!==ht)&&(I=it,k=ht,o.getReversed()&&(it=-it,ht=-ht),i.polygonOffset(it,ht))):et(i.POLYGON_OFFSET_FILL)}function Ke(B){B?Z(i.SCISSOR_TEST):et(i.SCISSOR_TEST)}function Pn(B){B===void 0&&(B=i.TEXTURE0+X-1),C!==B&&(i.activeTexture(B),C=B)}function Y(B,it,ht){ht===void 0&&(C===null?ht=i.TEXTURE0+X-1:ht=C);let dt=P[ht];dt===void 0&&(dt={type:void 0,texture:void 0},P[ht]=dt),(dt.type!==B||dt.texture!==it)&&(C!==ht&&(i.activeTexture(ht),C=ht),i.bindTexture(B,it||Q[B]),dt.type=B,dt.texture=it)}function kn(){let B=P[C];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function Ce(){try{i.compressedTexImage2D(...arguments)}catch(B){Vt("WebGLState:",B)}}function Pe(){try{i.compressedTexImage3D(...arguments)}catch(B){Vt("WebGLState:",B)}}function vt(){try{i.texSubImage2D(...arguments)}catch(B){Vt("WebGLState:",B)}}function We(){try{i.texSubImage3D(...arguments)}catch(B){Vt("WebGLState:",B)}}function Ht(){try{i.compressedTexSubImage2D(...arguments)}catch(B){Vt("WebGLState:",B)}}function Jt(){try{i.compressedTexSubImage3D(...arguments)}catch(B){Vt("WebGLState:",B)}}function L(){try{i.texStorage2D(...arguments)}catch(B){Vt("WebGLState:",B)}}function E(){try{i.texStorage3D(...arguments)}catch(B){Vt("WebGLState:",B)}}function $(){try{i.texImage2D(...arguments)}catch(B){Vt("WebGLState:",B)}}function ct(){try{i.texImage3D(...arguments)}catch(B){Vt("WebGLState:",B)}}function lt(B){return h[B]!==void 0?h[B]:i.getParameter(B)}function mt(B,it){h[B]!==it&&(i.pixelStorei(B,it),h[B]=it)}function xt(B){D.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),D.copy(B))}function st(B){H.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),H.copy(B))}function rt(B,it){let ht=c.get(it);ht===void 0&&(ht=new WeakMap,c.set(it,ht));let dt=ht.get(B);dt===void 0&&(dt=i.getUniformBlockIndex(it,B.name),i.uniformBlockBinding(it,dt,dt),ht.set(B,dt))}function gt(B,it,ht){let Mt=c.get(it).get(B);a[Mt]!==ht&&(i.bindBufferBase(i.UNIFORM_BUFFER,Mt,ht),a[Mt]=ht)}function Ct(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},C=null,P={},d={},a={},g=new WeakMap,m=[],y=null,f=!1,p=null,x=null,M=null,_=null,w=null,S=null,v=null,T=new kt(0,0,0),z=0,F=!1,G=null,q=null,N=null,I=null,k=null,D.set(0,0,i.canvas.width,i.canvas.height),H.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),l.reset()}return{buffers:{color:r,depth:o,stencil:l},enable:Z,disable:et,bindFramebuffer:at,getBoundFramebuffer:ot,drawBuffers:Et,useProgram:Rt,setBlending:Xt,setMaterial:de,setFlipSided:le,setCullFace:Ut,setLineWidth:se,setPolygonOffset:ve,setScissorTest:Ke,activeTexture:Pn,bindTexture:Y,unbindTexture:kn,compressedTexImage2D:Ce,compressedTexImage3D:Pe,texImage2D:$,texImage3D:ct,pixelStorei:mt,getParameter:lt,updateUBOMapping:rt,uniformBlockBinding:gt,texStorage2D:L,texStorage3D:E,texSubImage2D:vt,texSubImage3D:We,compressedTexSubImage2D:Ht,compressedTexSubImage3D:Jt,scissor:xt,viewport:st,reset:Ct}}function Jv(i,t,e,n,s,r,o){let l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,a=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new zt,u=new WeakMap,h=new Set,d,g=new WeakMap,m=new Set,y=new FinalizationRegistry(L=>m.delete(L)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(L,E){return f?new OffscreenCanvas(L,E):br("canvas")}function x(L,E,$){let ct=1,lt=Jt(L);if((lt.width>$||lt.height>$)&&(ct=$/Math.max(lt.width,lt.height)),ct<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let mt=Math.floor(ct*lt.width),xt=Math.floor(ct*lt.height);d===void 0&&(d=p(mt,xt));let st=E?p(mt,xt):d;return st.width=mt,st.height=xt,st.getContext("2d").drawImage(L,0,0,mt,xt),Wt("WebGLRenderer: Texture has been resized from ("+lt.width+"x"+lt.height+") to ("+mt+"x"+xt+")."),st}else return"data"in L&&Wt("WebGLRenderer: Image in DataTexture is too big ("+lt.width+"x"+lt.height+")."),L;return L}function M(L){return L.type===yn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:L.generateMipmaps}function _(L){i.generateMipmap(L)}function w(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(L,E,$,ct,lt,mt=!1){if(L!==null){if(i[L]!==void 0)return i[L];Wt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let xt;ct&&(xt=t.get("EXT_texture_norm16"),xt||Wt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let st=E;if(E===i.RED&&($===i.FLOAT&&(st=i.R32F),$===i.HALF_FLOAT&&(st=i.R16F),$===i.UNSIGNED_BYTE&&(st=i.R8),$===i.UNSIGNED_SHORT&&xt&&(st=xt.R16_EXT),$===i.SHORT&&xt&&(st=xt.R16_SNORM_EXT)),E===i.RED_INTEGER&&($===i.UNSIGNED_BYTE&&(st=i.R8UI),$===i.UNSIGNED_SHORT&&(st=i.R16UI),$===i.UNSIGNED_INT&&(st=i.R32UI),$===i.BYTE&&(st=i.R8I),$===i.SHORT&&(st=i.R16I),$===i.INT&&(st=i.R32I)),E===i.RG&&($===i.FLOAT&&(st=i.RG32F),$===i.HALF_FLOAT&&(st=i.RG16F),$===i.UNSIGNED_BYTE&&(st=i.RG8),$===i.UNSIGNED_SHORT&&xt&&(st=xt.RG16_EXT),$===i.SHORT&&xt&&(st=xt.RG16_SNORM_EXT)),E===i.RG_INTEGER&&($===i.UNSIGNED_BYTE&&(st=i.RG8UI),$===i.UNSIGNED_SHORT&&(st=i.RG16UI),$===i.UNSIGNED_INT&&(st=i.RG32UI),$===i.BYTE&&(st=i.RG8I),$===i.SHORT&&(st=i.RG16I),$===i.INT&&(st=i.RG32I)),E===i.RGB_INTEGER&&($===i.UNSIGNED_BYTE&&(st=i.RGB8UI),$===i.UNSIGNED_SHORT&&(st=i.RGB16UI),$===i.UNSIGNED_INT&&(st=i.RGB32UI),$===i.BYTE&&(st=i.RGB8I),$===i.SHORT&&(st=i.RGB16I),$===i.INT&&(st=i.RGB32I)),E===i.RGBA_INTEGER&&($===i.UNSIGNED_BYTE&&(st=i.RGBA8UI),$===i.UNSIGNED_SHORT&&(st=i.RGBA16UI),$===i.UNSIGNED_INT&&(st=i.RGBA32UI),$===i.BYTE&&(st=i.RGBA8I),$===i.SHORT&&(st=i.RGBA16I),$===i.INT&&(st=i.RGBA32I)),E===i.RGB&&($===i.UNSIGNED_SHORT&&xt&&(st=xt.RGB16_EXT),$===i.SHORT&&xt&&(st=xt.RGB16_SNORM_EXT),$===i.UNSIGNED_INT_5_9_9_9_REV&&(st=i.RGB9_E5),$===i.UNSIGNED_INT_10F_11F_11F_REV&&(st=i.R11F_G11F_B10F)),E===i.RGBA){let rt=mt?Mr:oe.getTransfer(lt);$===i.FLOAT&&(st=i.RGBA32F),$===i.HALF_FLOAT&&(st=i.RGBA16F),$===i.UNSIGNED_BYTE&&(st=rt===xe?i.SRGB8_ALPHA8:i.RGBA8),$===i.UNSIGNED_SHORT&&xt&&(st=xt.RGBA16_EXT),$===i.SHORT&&xt&&(st=xt.RGBA16_SNORM_EXT),$===i.UNSIGNED_SHORT_4_4_4_4&&(st=i.RGBA4),$===i.UNSIGNED_SHORT_5_5_5_1&&(st=i.RGB5_A1)}return(st===i.R16F||st===i.R32F||st===i.RG16F||st===i.RG32F||st===i.RGBA16F||st===i.RGBA32F)&&t.get("EXT_color_buffer_float"),st}function v(L,E){let $;return L?E===null||E===Oe||E===_s?$=i.DEPTH24_STENCIL8:E===yn?$=i.DEPTH32F_STENCIL8:E===nr&&($=i.DEPTH24_STENCIL8,Wt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Oe||E===_s?$=i.DEPTH_COMPONENT24:E===yn?$=i.DEPTH_COMPONENT32F:E===nr&&($=i.DEPTH_COMPONENT16),$}function T(L,E){return M(L)===!0||L.isFramebufferTexture&&L.minFilter!==he&&L.minFilter!==_e?Math.log2(Math.max(E.width,E.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?E.mipmaps.length:1}function z(L){let E=new WeakRef(L);n.get(L).__ref=E,m.add(E),y.register(L,E,E)}function F(L){let E=n.get(L).__ref;E!==void 0&&(m.delete(E),y.unregister(E))}function G(L){N(L.target)}function q(L){I(L.target)}function N(L){L.removeEventListener("dispose",G),F(L),X(L),L.isVideoTexture&&u.delete(L),L.isHTMLTexture&&h.delete(L)}function I(L){L.removeEventListener("dispose",q),F(L),b(L)}function k(){for(let L of m){let E=L.deref();E!==void 0&&(E.isRenderTarget===!0?I(E):N(E))}m.clear(),h.clear()}function X(L){let E=n.get(L);if(E.__webglInit===void 0)return;let $=L.source,ct=g.get($);if(ct){let lt=ct[E.__cacheKey];lt.usedTimes--,lt.usedTimes===0&&V(L),Object.keys(ct).length===0&&g.delete($)}n.remove(L)}function V(L){let E=n.get(L);i.deleteTexture(E.__webglTexture);let $=L.source,ct=g.get($);delete ct[E.__cacheKey],o.memory.textures--}function b(L){let E=n.get(L);E.__depthDisposeCallback&&E.__depthDisposeCallback();let $=L.depthTexture;if($&&$.renderTarget===L&&N($),L.isWebGLCubeRenderTarget)for(let lt=0;lt<6;lt++){if(Array.isArray(E.__webglFramebuffer[lt]))for(let mt=0;mt<E.__webglFramebuffer[lt].length;mt++)i.deleteFramebuffer(E.__webglFramebuffer[lt][mt]);else i.deleteFramebuffer(E.__webglFramebuffer[lt]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[lt])}else{if(Array.isArray(E.__webglFramebuffer))for(let lt=0;lt<E.__webglFramebuffer.length;lt++)i.deleteFramebuffer(E.__webglFramebuffer[lt]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let lt=0;lt<E.__webglColorRenderbuffer.length;lt++)E.__webglColorRenderbuffer[lt]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[lt]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let ct=L.textures;for(let lt=0,mt=ct.length;lt<mt;lt++){let xt=n.get(ct[lt]);xt.__webglTexture&&(i.deleteTexture(xt.__webglTexture),o.memory.textures--),n.remove(ct[lt])}n.remove(L)}let R=0;function C(){R=0}function P(){return R}function U(L){R=L}function O(){let L=R;return L>=s.maxTextures&&Wt("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),R+=1,L}function D(L){let E=[];return E.push(L.wrapS),E.push(L.wrapT),E.push(L.wrapR||0),E.push(L.magFilter),E.push(L.minFilter),E.push(L.anisotropy),E.push(L.internalFormat),E.push(L.format),E.push(L.type),E.push(L.generateMipmaps),E.push(L.mipmapsAutoUpdate),E.push(L.premultiplyAlpha),E.push(L.flipY),E.push(L.unpackAlignment),E.push(L.colorSpace),E.join()}function H(L,E){let $=n.get(L);if(L.isVideoTexture&&We(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&$.__version!==L.version){let ct=L.image;if(ct===null)Wt("WebGLRenderer: Texture marked for update but no image data found.");else if(ct.complete===!1)Wt("WebGLRenderer: Texture marked for update but image is incomplete");else{Xt($,L,E);return}}else L.isExternalTexture&&($.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,$.__webglTexture,i.TEXTURE0+E)}function J(L,E){let $=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&$.__version!==L.version){Xt($,L,E);return}else L.isExternalTexture&&($.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,$.__webglTexture,i.TEXTURE0+E)}function Q(L,E){let $=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&$.__version!==L.version){Xt($,L,E);return}e.bindTexture(i.TEXTURE_3D,$.__webglTexture,i.TEXTURE0+E)}function Z(L,E){let $=n.get(L);if(L.version>0&&$.__version!==L.version){de($,L,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture,i.TEXTURE0+E)}let et={[Dn]:i.REPEAT,[$e]:i.CLAMP_TO_EDGE,[Zo]:i.MIRRORED_REPEAT},at={[he]:i.NEAREST,[_a]:i.NEAREST_MIPMAP_NEAREST,[Fc]:i.NEAREST_MIPMAP_LINEAR,[_e]:i.LINEAR,[Bu]:i.LINEAR_MIPMAP_NEAREST,[un]:i.LINEAR_MIPMAP_LINEAR},ot={[Gu]:i.NEVER,[Wc]:i.ALWAYS,[Vu]:i.LESS,[si]:i.LEQUAL,[Wu]:i.EQUAL,[Vc]:i.GEQUAL,[qu]:i.GREATER,[Xu]:i.NOTEQUAL};function Et(L,E){let $=E.magFilter,ct=E.minFilter;if(E.type===yn&&E.format!==fi&&E.format!==Mi&&t.has("OES_texture_float_linear")===!1&&(($!==he||ct!==he&&ct!==_a)&&di("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),$=he,ct=ct!==he&&ct!==_e&&E.mipmaps.length>0?_a:he),i.texParameteri(L,i.TEXTURE_WRAP_S,et[E.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,et[E.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,et[E.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,at[$]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,at[ct]),E.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,ot[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===he||E.minFilter!==Fc&&E.minFilter!==un||E.type===yn&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let lt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,lt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function Rt(L,E){let $=!1;L.__webglInit===void 0&&(L.__webglInit=!0,E.addEventListener("dispose",G),z(E));let ct=E.source,lt=g.get(ct);lt===void 0&&(lt={},g.set(ct,lt));let mt=D(E);if(mt!==L.__cacheKey){lt[mt]===void 0&&(lt[mt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,$=!0),lt[mt].usedTimes++;let xt=lt[L.__cacheKey];xt!==void 0&&(lt[L.__cacheKey].usedTimes--,xt.usedTimes===0&&V(E)),L.__cacheKey=mt,L.__webglTexture=lt[mt].texture}return $}function St(L,E,$){return Math.floor(Math.floor(L/$)/E)}function Zt(L,E,$,ct){let mt=L.updateRanges;if(mt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,$,ct,E.data);else{mt.sort((Ct,B)=>Ct.start-B.start);let xt=0;for(let Ct=1;Ct<mt.length;Ct++){let B=mt[xt],it=mt[Ct],ht=B.start+B.count,dt=St(it.start,E.width,4),Mt=St(B.start,E.width,4);it.start<=ht+1&&dt===Mt&&St(it.start+it.count-1,E.width,4)===dt?B.count=Math.max(B.count,it.start+it.count-B.start):(++xt,mt[xt]=it)}mt.length=xt+1;let st=e.getParameter(i.UNPACK_ROW_LENGTH),rt=e.getParameter(i.UNPACK_SKIP_PIXELS),gt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let Ct=0,B=mt.length;Ct<B;Ct++){let it=mt[Ct],ht=Math.floor(it.start/4),dt=Math.ceil(it.count/4),Mt=ht%E.width,bt=Math.floor(ht/E.width),Gt=dt,ut=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(i.UNPACK_SKIP_ROWS,bt),e.texSubImage2D(i.TEXTURE_2D,0,Mt,bt,Gt,ut,$,ct,E.data)}L.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,st),e.pixelStorei(i.UNPACK_SKIP_PIXELS,rt),e.pixelStorei(i.UNPACK_SKIP_ROWS,gt)}}function Xt(L,E,$){let ct=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ct=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ct=i.TEXTURE_3D);let lt=Rt(L,E),mt=E.source;e.bindTexture(ct,L.__webglTexture,i.TEXTURE0+$);let xt=n.get(mt);if(mt.version!==xt.__version||lt===!0){if(e.activeTexture(i.TEXTURE0+$),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let ut=oe.getPrimaries(oe.workingColorSpace),te=E.colorSpace===Fi?null:oe.getPrimaries(E.colorSpace),Dt=E.colorSpace===Fi||ut===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt)}e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let rt=x(E.image,!1,s.maxTextureSize);rt=Ht(E,rt);let gt=r.convert(E.format,E.colorSpace),Ct=r.convert(E.type),B=S(E.internalFormat,gt,Ct,E.normalized,E.colorSpace,E.isVideoTexture);Et(ct,E);let it,ht=E.mipmaps,dt=E.isVideoTexture!==!0,Mt=xt.__version===void 0||lt===!0,bt=mt.dataReady,Gt=T(E,rt);if(E.isDepthTexture)B=v(E.format===Mi,E.type),Mt&&(dt?e.texStorage2D(i.TEXTURE_2D,1,B,rt.width,rt.height):e.texImage2D(i.TEXTURE_2D,0,B,rt.width,rt.height,0,gt,Ct,null));else if(E.isDataTexture)if(ht.length>0){dt&&Mt&&e.texStorage2D(i.TEXTURE_2D,Gt,B,ht[0].width,ht[0].height);for(let ut=0,te=ht.length;ut<te;ut++)it=ht[ut],dt?bt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,it.width,it.height,gt,Ct,it.data):e.texImage2D(i.TEXTURE_2D,ut,B,it.width,it.height,0,gt,Ct,it.data);E.generateMipmaps=!1}else dt?(Mt&&e.texStorage2D(i.TEXTURE_2D,Gt,B,rt.width,rt.height),bt&&Zt(E,rt,gt,Ct)):e.texImage2D(i.TEXTURE_2D,0,B,rt.width,rt.height,0,gt,Ct,rt.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){dt&&Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Gt,B,ht[0].width,ht[0].height,rt.depth);for(let ut=0,te=ht.length;ut<te;ut++)if(it=ht[ut],E.format!==An)if(gt!==null)if(dt){if(bt)if(E.layerUpdates.size>0){let Dt=$c(it.width,it.height,E.format,E.type);for(let Tt of E.layerUpdates){let ee=it.data.subarray(Tt*Dt/it.data.BYTES_PER_ELEMENT,(Tt+1)*Dt/it.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,Tt,it.width,it.height,1,gt,ee)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,it.width,it.height,rt.depth,gt,it.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,B,it.width,it.height,rt.depth,0,it.data,0,0);else Wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else dt?bt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,it.width,it.height,rt.depth,gt,Ct,it.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,B,it.width,it.height,rt.depth,0,gt,Ct,it.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{dt&&Mt&&e.texStorage2D(i.TEXTURE_2D,Gt,B,ht[0].width,ht[0].height);for(let ut=0,te=ht.length;ut<te;ut++)it=ht[ut],E.format!==An?gt!==null?dt?bt&&e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,it.width,it.height,gt,it.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,B,it.width,it.height,0,it.data):Wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):dt?bt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,it.width,it.height,gt,Ct,it.data):e.texImage2D(i.TEXTURE_2D,ut,B,it.width,it.height,0,gt,Ct,it.data)}else if(E.isDataArrayTexture)if(dt){if(Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Gt,B,rt.width,rt.height,rt.depth),bt)if(E.layerUpdates.size>0){let ut=$c(rt.width,rt.height,E.format,E.type);for(let te of E.layerUpdates){let Dt=rt.data.subarray(te*ut/rt.data.BYTES_PER_ELEMENT,(te+1)*ut/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,te,rt.width,rt.height,1,gt,Ct,Dt)}E.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,gt,Ct,rt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,B,rt.width,rt.height,rt.depth,0,gt,Ct,rt.data);else if(E.isData3DTexture)dt?(Mt&&e.texStorage3D(i.TEXTURE_3D,Gt,B,rt.width,rt.height,rt.depth),bt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,gt,Ct,rt.data)):e.texImage3D(i.TEXTURE_3D,0,B,rt.width,rt.height,rt.depth,0,gt,Ct,rt.data);else if(E.isFramebufferTexture){if(Mt)if(dt)e.texStorage2D(i.TEXTURE_2D,Gt,B,rt.width,rt.height);else{let ut=rt.width,te=rt.height;for(let Dt=0;Dt<Gt;Dt++)e.texImage2D(i.TEXTURE_2D,Dt,B,ut,te,0,gt,Ct,null),ut>>=1,te>>=1}}else if(E.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ut=i.canvas;if(ut.getAttribute("content")!=="drawable"&&ut.setAttribute("content","drawable"),rt.hasAttribute("drawable")||rt.setAttribute("drawable",""),rt.parentNode!==ut){ut.appendChild(rt),h.add(E),ut.onpaint=ee=>{let He=ee.changedElements;for(let Jn of h)He.includes(Jn.image)&&(Jn.needsUpdate=!0)},ut.requestPaint();return}let te;try{te=ut.getElementImageDefaultSize(rt)}catch(ee){if(ee.name!=="InvalidStateError")throw ee;ut.requestPaint();return}let Dt=Math.ceil(te.width),Tt=Math.ceil(te.height);if(Dt===0||Tt===0)return;(Mt||L.__width!==Dt||L.__height!==Tt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Dt,Tt,0,i.RGBA,i.UNSIGNED_BYTE,null),L.__width=Dt,L.__height=Tt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,rt,{width:Dt,height:Tt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ht.length>0){if(dt&&Mt){let ut=Jt(ht[0]);e.texStorage2D(i.TEXTURE_2D,Gt,B,ut.width,ut.height)}for(let ut=0,te=ht.length;ut<te;ut++)it=ht[ut],dt?bt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,gt,Ct,it):e.texImage2D(i.TEXTURE_2D,ut,B,gt,Ct,it);E.generateMipmaps=!1}else if(dt){if(Mt){let ut=Jt(rt);e.texStorage2D(i.TEXTURE_2D,Gt,B,ut.width,ut.height)}bt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,gt,Ct,rt)}else e.texImage2D(i.TEXTURE_2D,0,B,gt,Ct,rt);M(E)&&E.mipmapsAutoUpdate===!0&&_(ct),xt.__version=mt.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function de(L,E,$){if(E.image.length!==6)return;let ct=Rt(L,E),lt=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+$);let mt=n.get(lt);if(lt.version!==mt.__version||ct===!0){e.activeTexture(i.TEXTURE0+$);let xt=oe.getPrimaries(oe.workingColorSpace),st=E.colorSpace===Fi?null:oe.getPrimaries(E.colorSpace),rt=E.colorSpace===Fi||xt===st?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let gt=E.isCompressedTexture||E.image[0].isCompressedTexture,Ct=E.image[0]&&E.image[0].isDataTexture,B=[];for(let Tt=0;Tt<6;Tt++)!gt&&!Ct?B[Tt]=x(E.image[Tt],!0,s.maxCubemapSize):B[Tt]=Ct?E.image[Tt].image:E.image[Tt],B[Tt]=Ht(E,B[Tt]);let it=B[0],ht=r.convert(E.format,E.colorSpace),dt=r.convert(E.type),Mt=S(E.internalFormat,ht,dt,E.normalized,E.colorSpace),bt=E.isVideoTexture!==!0,Gt=mt.__version===void 0||ct===!0,ut=lt.dataReady,te=T(E,it);Et(i.TEXTURE_CUBE_MAP,E);let Dt;if(E.isDepthTexture){if(Mt=v(E.format===Mi,E.type),Gt)if(bt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Mt,it.width,it.height);else for(let Tt=0;Tt<6;Tt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,Mt,it.width,it.height,0,ht,dt,null)}else if(gt){bt&&Gt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,te,Mt,it.width,it.height);for(let Tt=0;Tt<6;Tt++){Dt=B[Tt].mipmaps;for(let ee=0;ee<Dt.length;ee++){let He=Dt[ee];E.format!==An?ht!==null?bt?ut&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee,0,0,He.width,He.height,ht,He.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee,Mt,He.width,He.height,0,He.data):Wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):bt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee,0,0,He.width,He.height,ht,dt,He.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee,Mt,He.width,He.height,0,ht,dt,He.data)}}}else{if(Dt=E.mipmaps,bt&&Gt){Dt.length>0&&te++;let Tt=Jt(B[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,te,Mt,Tt.width,Tt.height)}for(let Tt=0;Tt<6;Tt++)if(Ct){bt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,B[Tt].width,B[Tt].height,ht,dt,B[Tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,Mt,B[Tt].width,B[Tt].height,0,ht,dt,B[Tt].data);for(let ee=0;ee<Dt.length;ee++){let Jn=Dt[ee].image[Tt].image;bt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee+1,0,0,Jn.width,Jn.height,ht,dt,Jn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee+1,Mt,Jn.width,Jn.height,0,ht,dt,Jn.data)}}else{bt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,ht,dt,B[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,Mt,ht,dt,B[Tt]);for(let ee=0;ee<Dt.length;ee++){let He=Dt[ee];bt?ut&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee+1,0,0,ht,dt,He.image[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,ee+1,Mt,ht,dt,He.image[Tt])}}}M(E)&&E.mipmapsAutoUpdate===!0&&_(i.TEXTURE_CUBE_MAP),mt.__version=lt.version,E.onUpdate&&E.onUpdate(E)}L.__version=E.version}function le(L,E,$,ct,lt,mt){let xt=r.convert($.format,$.colorSpace),st=r.convert($.type),rt=S($.internalFormat,xt,st,$.normalized,$.colorSpace),gt=n.get(E),Ct=n.get($);if(Ct.__renderTarget=E,!gt.__hasExternalTextures){let B=Math.max(1,E.width>>mt),it=Math.max(1,E.height>>mt);lt===i.TEXTURE_3D||lt===i.TEXTURE_2D_ARRAY?e.texImage3D(lt,mt,rt,B,it,E.depth,0,xt,st,null):e.texImage2D(lt,mt,rt,B,it,0,xt,st,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),vt(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ct,lt,Ct.__webglTexture,0,Pe(E)):(lt===i.TEXTURE_2D||lt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&lt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ct,lt,Ct.__webglTexture,mt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ut(L,E,$){if(i.bindRenderbuffer(i.RENDERBUFFER,L),E.depthBuffer){let ct=E.depthTexture,lt=ct&&ct.isDepthTexture?ct.type:null,mt=v(E.stencilBuffer,lt),xt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;vt(E)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe(E),mt,E.width,E.height):$?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe(E),mt,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,mt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,L)}else{let ct=E.textures;for(let lt=0;lt<ct.length;lt++){let mt=ct[lt],xt=r.convert(mt.format,mt.colorSpace),st=r.convert(mt.type),rt=S(mt.internalFormat,xt,st,mt.normalized,mt.colorSpace);vt(E)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pe(E),rt,E.width,E.height):$?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe(E),rt,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,rt,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function se(L,E,$){let ct=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let lt=n.get(E.depthTexture);lt.__renderTarget=E;let mt=ct?E.depthTexture.image[0]:E.depthTexture.image;(!lt.__webglTexture||mt.width!==E.width||mt.height!==E.height)&&(mt.width=E.width,mt.height=E.height,E.depthTexture.needsUpdate=!0),ct?Z(E.depthTexture,0):H(E.depthTexture,0);let xt=lt.__webglTexture,st=Pe(E),rt=ct?i.TEXTURE_CUBE_MAP_POSITIVE_X+$:i.TEXTURE_2D,gt=E.depthTexture.format===Mi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===fi)vt(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,rt,xt,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,gt,rt,xt,0);else if(E.depthTexture.format===Mi)vt(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,rt,xt,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,gt,rt,xt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ve(L){let E=n.get(L),$=L.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==L.depthTexture){let ct=L.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ct){let lt=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ct.removeEventListener("dispose",lt)};ct.addEventListener("dispose",lt),E.__depthDisposeCallback=lt}E.__boundDepthTexture=ct}if(L.depthTexture&&!E.__autoAllocateDepthBuffer)if($)for(let ct=0;ct<6;ct++)se(E.__webglFramebuffer[ct],L,ct);else L.texture.mipmaps.length>0?se(E.__webglFramebuffer[0],L,0):se(E.__webglFramebuffer,L,0);else if($){E.__webglDepthbuffer=[];for(let ct=0;ct<6;ct++)if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[ct]),E.__webglDepthbuffer[ct]===void 0)E.__webglDepthbuffer[ct]=i.createRenderbuffer(),Ut(E.__webglDepthbuffer[ct],L,!1);else{let lt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,mt=E.__webglDepthbuffer[ct];i.bindRenderbuffer(i.RENDERBUFFER,mt),i.framebufferRenderbuffer(i.FRAMEBUFFER,lt,i.RENDERBUFFER,mt)}}else if(L.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),Ut(E.__webglDepthbuffer,L,!1);else{let lt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,mt=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,mt),i.framebufferRenderbuffer(i.FRAMEBUFFER,lt,i.RENDERBUFFER,mt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ke(L,E,$){let ct=n.get(L);E!==void 0&&le(ct.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),$!==void 0&&ve(L)}function Pn(L){let E=L.texture,$=n.get(L),ct=n.get(E);L.addEventListener("dispose",q),z(L);let lt=L.textures,mt=L.isWebGLCubeRenderTarget===!0,xt=lt.length>1;if(xt||(ct.__webglTexture===void 0&&(ct.__webglTexture=i.createTexture()),ct.__version=E.version,o.memory.textures++),mt){$.__webglFramebuffer=[];for(let st=0;st<6;st++)if(E.mipmaps.length>0){$.__webglFramebuffer[st]=[];for(let rt=0;rt<E.mipmaps.length;rt++)$.__webglFramebuffer[st][rt]=i.createFramebuffer()}else $.__webglFramebuffer[st]=i.createFramebuffer()}else{if(E.mipmaps.length>0){$.__webglFramebuffer=[];for(let st=0;st<E.mipmaps.length;st++)$.__webglFramebuffer[st]=i.createFramebuffer()}else $.__webglFramebuffer=i.createFramebuffer();if(xt)for(let st=0,rt=lt.length;st<rt;st++){let gt=n.get(lt[st]);gt.__webglTexture===void 0&&(gt.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&vt(L)===!1){$.__webglMultisampledFramebuffer=i.createFramebuffer(),$.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,$.__webglMultisampledFramebuffer);for(let st=0;st<lt.length;st++){let rt=lt[st];$.__webglColorRenderbuffer[st]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,$.__webglColorRenderbuffer[st]);let gt=r.convert(rt.format,rt.colorSpace),Ct=r.convert(rt.type),B=S(rt.internalFormat,gt,Ct,rt.normalized,rt.colorSpace,L.isXRRenderTarget===!0),it=Pe(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,it,B,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+st,i.RENDERBUFFER,$.__webglColorRenderbuffer[st])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&($.__webglDepthRenderbuffer=i.createRenderbuffer(),Ut($.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(mt){e.bindTexture(i.TEXTURE_CUBE_MAP,ct.__webglTexture),Et(i.TEXTURE_CUBE_MAP,E);for(let st=0;st<6;st++)if(E.mipmaps.length>0)for(let rt=0;rt<E.mipmaps.length;rt++)le($.__webglFramebuffer[st][rt],L,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+st,rt);else le($.__webglFramebuffer[st],L,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0);M(E)?_(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(xt){for(let st=0,rt=lt.length;st<rt;st++){let gt=lt[st],Ct=n.get(gt),B=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(B=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(B,Ct.__webglTexture),Et(B,gt),le($.__webglFramebuffer,L,gt,i.COLOR_ATTACHMENT0+st,B,0),M(gt)&&_(B)}e.unbindTexture()}else{let st=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(st=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(st,ct.__webglTexture),Et(st,E),E.mipmaps.length>0)for(let rt=0;rt<E.mipmaps.length;rt++)le($.__webglFramebuffer[rt],L,E,i.COLOR_ATTACHMENT0,st,rt);else le($.__webglFramebuffer,L,E,i.COLOR_ATTACHMENT0,st,0);M(E)?_(st):E.mipmaps.length>0&&i.texParameteri(st,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}L.depthBuffer&&ve(L)}function Y(L){let E=L.textures;for(let $=0,ct=E.length;$<ct;$++){let lt=E[$];if(M(lt)&&lt.mipmapsAutoUpdate===!0){let mt=w(L),xt=n.get(lt).__webglTexture;e.bindTexture(mt,xt),_(mt),e.unbindTexture()}}}let kn=[];function Ce(L){if(L.samples>0){if(vt(L)===!1){let E=L.textures,$=L.width,ct=L.height,lt=i.COLOR_BUFFER_BIT,mt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=n.get(L),st=E.length>1;if(st)for(let gt=0;gt<E.length;gt++)e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let gt=0;gt<E.length;gt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(lt|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(lt|=i.STENCIL_BUFFER_BIT)),st){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,xt.__webglColorRenderbuffer[gt]);let Ct=n.get(E[gt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ct,0)}i.blitFramebuffer(0,0,$,ct,0,0,$,ct,lt,i.NEAREST),a===!0&&(kn.length=0,kn.push(i.COLOR_ATTACHMENT0+gt),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&kn.push(mt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,kn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),st)for(let gt=0;gt<E.length;gt++){e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,xt.__webglColorRenderbuffer[gt]);let Ct=n.get(E[gt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,Ct,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&a){let E=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function Pe(L){return Math.min(s.maxSamples,L.samples)}function vt(L){let E=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function We(L){let E=o.render.frame;u.get(L)!==E&&(u.set(L,E),L.update())}function Ht(L,E){let $=L.colorSpace,ct=L.format,lt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||$!==ms&&$!==Fi&&(oe.getTransfer($)===xe?(ct!==An||lt!==_n)&&Wt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Vt("WebGLTextures: Unsupported texture color space:",$)),E}function Jt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=C,this.getTextureUnits=P,this.setTextureUnits=U,this.setTexture2D=H,this.setTexture2DArray=J,this.setTexture3D=Q,this.setTextureCube=Z,this.rebindTextures=Ke,this.setupRenderTarget=Pn,this.updateRenderTargetMipmap=Y,this.updateMultisampleRenderTarget=Ce,this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=le,this.useMultisampledRTT=vt,this.dispose=k}function $v(i,t){function e(n,s=Fi){let r,o=oe.getTransfer(s);if(n===_n)return i.UNSIGNED_BYTE;if(n===Ma)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Sa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Bc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===zc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Uc)return i.BYTE;if(n===Oc)return i.SHORT;if(n===nr)return i.UNSIGNED_SHORT;if(n===ya)return i.INT;if(n===Oe)return i.UNSIGNED_INT;if(n===yn)return i.FLOAT;if(n===tn)return i.HALF_FLOAT;if(n===kc)return i.ALPHA;if(n===Hc)return i.RGB;if(n===An)return i.RGBA;if(n===fi)return i.DEPTH_COMPONENT;if(n===Mi)return i.DEPTH_STENCIL;if(n===ba)return i.RED;if(n===Ta)return i.RED_INTEGER;if(n===Qi)return i.RG;if(n===wa)return i.RG_INTEGER;if(n===Ea)return i.RGBA_INTEGER;if(n===zr||n===kr||n===Hr||n===Gr)if(o===xe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===zr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===zr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===kr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Gr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Aa||n===Ra||n===Ca||n===Pa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Aa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ra)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ca)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Pa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ia||n===La||n===Na||n===Da||n===Fa||n===Vr||n===Ua)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ia||n===La)return o===xe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Na)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Da)return r.COMPRESSED_R11_EAC;if(n===Fa)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Vr)return r.COMPRESSED_RG11_EAC;if(n===Ua)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Oa||n===Ba||n===za||n===ka||n===Ha||n===Ga||n===Va||n===Wa||n===qa||n===Xa||n===Ya||n===Za||n===Ka||n===Ja)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oa)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ba)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===za)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ka)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ha)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ga)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Va)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wa)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===qa)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Xa)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ya)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Za)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ka)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ja)return o===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===$a||n===ja||n===Qa)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===$a)return o===xe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ja)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Qa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===tl||n===el||n===Wr||n===nl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===tl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===el)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Wr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===nl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===_s?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var jv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Qv=`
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

}`,dh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Lr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ie({vertexShader:jv,fragmentShader:Qv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Nt(new xs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},fh=class extends pi{constructor(t,e){super();let n=this,s=null,r=1,o=null,l="local-floor",a=1,c=null,u=null,h=null,d=null,g=null,m=null,y=typeof XRWebGLBinding<"u",f=new dh,p={},x=e.getContextAttributes(),M=null,_=null,w=[],S=[],v=new zt,T=null,z=null,F=new gn;F.viewport=new $t;let G=new gn;G.viewport=new $t;let q=[F,G],N=new va,I=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(D){let H=w[D];return H===void 0&&(H=new Qs,w[D]=H),H.getTargetRaySpace()},this.getControllerGrip=function(D){let H=w[D];return H===void 0&&(H=new Qs,w[D]=H),H.getGripSpace()},this.getHand=function(D){let H=w[D];return H===void 0&&(H=new Qs,w[D]=H),H.getHandSpace()};function X(D){let H=S.indexOf(D.inputSource);if(H===-1)return;let J=w[H];J!==void 0&&(J.update(D.inputSource,D.frame,c||o),J.dispatchEvent({type:D.type,data:D.inputSource}))}function V(){s.removeEventListener("select",X),s.removeEventListener("selectstart",X),s.removeEventListener("selectend",X),s.removeEventListener("squeeze",X),s.removeEventListener("squeezestart",X),s.removeEventListener("squeezeend",X),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",b);for(let D=0;D<w.length;D++){let H=S[D];H!==null&&(S[D]=null,w[D].disconnect(H))}I=null,k=null,f.reset();for(let D in p)delete p[D];if(t.setRenderTarget(M),g=null,d=null,h=null,s=null,_=null,O.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(v.width,v.height,!1),z!==null){let D=z.camera;D.fov=z.fov,D.zoom=z.zoom,D.updateProjectionMatrix(),z=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(D){r=D,n.isPresenting===!0&&Wt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(D){l=D,n.isPresenting===!0&&Wt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(D){c=D},this.getBaseLayer=function(){return d!==null?d:g},this.getBinding=function(){return h===null&&y&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(D){if(s=D,s!==null){if(M=t.getRenderTarget(),s.addEventListener("select",X),s.addEventListener("selectstart",X),s.addEventListener("selectend",X),s.addEventListener("squeeze",X),s.addEventListener("squeezestart",X),s.addEventListener("squeezeend",X),s.addEventListener("end",V),s.addEventListener("inputsourceschange",b),x.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(v),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let J=null,Q=null,Z=null;x.depth&&(Z=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,J=x.stencil?Mi:fi,Q=x.stencil?_s:Oe);let et={colorFormat:e.RGBA8,depthFormat:Z,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(et),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),_=new Le(d.textureWidth,d.textureHeight,{format:An,type:_n,depthTexture:new Xe(d.textureWidth,d.textureHeight,Q,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let J={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,e,J),s.updateRenderState({baseLayer:g}),t.setPixelRatio(1),t.setSize(g.framebufferWidth,g.framebufferHeight,!1),_=new Le(g.framebufferWidth,g.framebufferHeight,{format:An,type:_n,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(a),c=null,o=await s.requestReferenceSpace(l),O.setContext(s),O.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function b(D){for(let H=0;H<D.removed.length;H++){let J=D.removed[H],Q=S.indexOf(J);Q>=0&&(S[Q]=null,w[Q].disconnect(J))}for(let H=0;H<D.added.length;H++){let J=D.added[H],Q=S.indexOf(J);if(Q===-1){for(let et=0;et<w.length;et++)if(et>=S.length){S.push(J),Q=et;break}else if(S[et]===null){S[et]=J,Q=et;break}if(Q===-1)break}let Z=w[Q];Z&&Z.connect(J)}}function R(D,H){H===null?D.matrixWorld.copy(D.matrix):D.matrixWorld.multiplyMatrices(H.matrixWorld,D.matrix),D.matrixWorldInverse.copy(D.matrixWorld).invert()}this.updateCamera=function(D){if(s===null)return;let H=D.near,J=D.far;f.texture!==null&&(f.depthNear>0&&(H=f.depthNear),f.depthFar>0&&(J=f.depthFar)),N.near=G.near=F.near=H,N.far=G.far=F.far=J,(I!==N.near||k!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),I=N.near,k=N.far),N.layers.mask=D.layers.mask|6,F.layers.mask=N.layers.mask&-5,G.layers.mask=N.layers.mask&-3;let Q=D.parent,Z=N.cameras;R(N,Q);for(let et=0;et<Z.length;et++)R(Z[et],Q);N.projectionMatrix.copy(F.projectionMatrix),N.projectionMatrixInverse.copy(F.projectionMatrixInverse),z===null&&D.isPerspectiveCamera&&(z={camera:D,fov:D.fov,zoom:D.zoom}),C(D,N,Q)};function C(D,H,J){J===null?D.matrix.copy(H.matrixWorld):(D.matrix.copy(J.matrixWorld),D.matrix.invert(),D.matrix.multiply(H.matrixWorld)),D.matrix.decompose(D.position,D.quaternion,D.scale),D.updateMatrixWorld(!0),D.projectionMatrix.copy(H.projectionMatrix),D.projectionMatrixInverse.copy(H.projectionMatrixInverse),D.isPerspectiveCamera&&(D.fov=Jo*2*Math.atan(1/D.projectionMatrix.elements[5]),D.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&g===null))return a},this.setFoveation=function(D){a=D,d!==null&&(d.fixedFoveation=D),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=D)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(N)},this.getCameraTexture=function(D){return p[D]};let P=null;function U(D,H){if(u=H.getViewerPose(c||o),m=H,u!==null){let J=u.views;g!==null&&(t.setRenderTargetFramebuffer(_,g.framebuffer),t.setRenderTarget(_));let Q=!1;J.length!==N.cameras.length&&(N.cameras.length=0,Q=!0);for(let ot=0;ot<J.length;ot++){let Et=J[ot],Rt=null;if(g!==null)Rt=g.getViewport(Et);else{let Zt=h.getViewSubImage(d,Et);Rt=Zt.viewport,ot===0&&(t.setRenderTargetTextures(_,Zt.colorTexture,Zt.depthStencilTexture),t.setRenderTarget(_))}let St=q[ot];St===void 0&&(St=new gn,St.layers.enable(ot),St.viewport=new $t,q[ot]=St),St.matrix.fromArray(Et.transform.matrix),St.matrix.decompose(St.position,St.quaternion,St.scale),St.projectionMatrix.fromArray(Et.projectionMatrix),St.projectionMatrixInverse.copy(St.projectionMatrix).invert(),St.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),ot===0&&(N.matrix.copy(St.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Q===!0&&N.cameras.push(St)}let Z=s.enabledFeatures;if(Z&&Z.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){h=n.getBinding();let ot=h.getDepthInformation(J[0]);ot&&ot.isValid&&ot.texture&&f.init(ot,s.renderState)}if(Z&&Z.includes("camera-access")&&y){t.state.unbindTexture(),h=n.getBinding();for(let ot=0;ot<J.length;ot++){let Et=J[ot].camera;if(Et){let Rt=p[Et];Rt||(Rt=new Lr,p[Et]=Rt);let St=h.getCameraImage(Et);Rt.sourceTexture=St}}}}for(let J=0;J<w.length;J++){let Q=S[J],Z=w[J];Q!==null&&Z!==void 0&&Z.update(Q,H,c||o)}P&&P(D,H),H.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:H}),m=null}let O=new bd;O.setAnimationLoop(U),this.setAnimationLoop=function(D){P=D},this.dispose=function(){}}},tx=new Yt,Nd=new Kt;Nd.set(-1,0,0,0,1,0,0,0,1);function ex(i,t){function e(f,p){f.matrixAutoUpdate===!0&&f.updateMatrix(),p.value.copy(f.matrix)}function n(f,p){p.color.getRGB(f.fogColor.value,Zc(i)),p.isFog?(f.fogNear.value=p.near,f.fogFar.value=p.far):p.isFogExp2&&(f.fogDensity.value=p.density)}function s(f,p,x,M,_){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(f,p):p.isMeshLambertMaterial?(r(f,p),p.envMap&&(f.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(f,p),h(f,p)):p.isMeshPhongMaterial?(r(f,p),u(f,p),p.envMap&&(f.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(f,p),d(f,p),p.isMeshPhysicalMaterial&&g(f,p,_)):p.isMeshMatcapMaterial?(r(f,p),m(f,p)):p.isMeshDepthMaterial?r(f,p):p.isMeshDistanceMaterial?(r(f,p),y(f,p)):p.isMeshNormalMaterial?r(f,p):p.isLineBasicMaterial?(o(f,p),p.isLineDashedMaterial&&l(f,p)):p.isPointsMaterial?a(f,p,x,M):p.isSpriteMaterial?c(f,p):p.isShadowMaterial?(f.color.value.copy(p.color),f.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(f,p){f.opacity.value=p.opacity,p.color&&f.diffuse.value.copy(p.color),p.emissive&&f.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(f.map.value=p.map,e(p.map,f.mapTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,e(p.alphaMap,f.alphaMapTransform)),p.bumpMap&&(f.bumpMap.value=p.bumpMap,e(p.bumpMap,f.bumpMapTransform),f.bumpScale.value=p.bumpScale,p.side===Qe&&(f.bumpScale.value*=-1)),p.normalMap&&(f.normalMap.value=p.normalMap,e(p.normalMap,f.normalMapTransform),f.normalScale.value.copy(p.normalScale),p.side===Qe&&f.normalScale.value.negate()),p.displacementMap&&(f.displacementMap.value=p.displacementMap,e(p.displacementMap,f.displacementMapTransform),f.displacementScale.value=p.displacementScale,f.displacementBias.value=p.displacementBias),p.emissiveMap&&(f.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,f.emissiveMapTransform)),p.specularMap&&(f.specularMap.value=p.specularMap,e(p.specularMap,f.specularMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest);let x=t.get(p),M=x.envMap,_=x.envMapRotation;M&&(f.envMap.value=M,f.envMapRotation.value.setFromMatrix4(tx.makeRotationFromEuler(_)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(Nd),f.reflectivity.value=p.reflectivity,f.ior.value=p.ior,f.refractionRatio.value=p.refractionRatio),p.lightMap&&(f.lightMap.value=p.lightMap,f.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,f.lightMapTransform)),p.aoMap&&(f.aoMap.value=p.aoMap,f.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,f.aoMapTransform))}function o(f,p){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,p.map&&(f.map.value=p.map,e(p.map,f.mapTransform))}function l(f,p){f.dashSize.value=p.dashSize,f.totalSize.value=p.dashSize+p.gapSize,f.scale.value=p.scale}function a(f,p,x,M){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,f.size.value=p.size*x,f.scale.value=M*.5,p.map&&(f.map.value=p.map,e(p.map,f.uvTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,e(p.alphaMap,f.alphaMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest)}function c(f,p){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,f.rotation.value=p.rotation,p.map&&(f.map.value=p.map,e(p.map,f.mapTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,e(p.alphaMap,f.alphaMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest)}function u(f,p){f.specular.value.copy(p.specular),f.shininess.value=Math.max(p.shininess,1e-4)}function h(f,p){p.gradientMap&&(f.gradientMap.value=p.gradientMap)}function d(f,p){f.metalness.value=p.metalness,p.metalnessMap&&(f.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,f.metalnessMapTransform)),f.roughness.value=p.roughness,p.roughnessMap&&(f.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,f.roughnessMapTransform)),p.envMap&&(f.envMapIntensity.value=p.envMapIntensity)}function g(f,p,x){f.ior.value=p.ior,p.diffuseRoughness>0&&(f.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),p.sheen>0&&(f.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),f.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(f.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,f.sheenColorMapTransform)),p.sheenRoughnessMap&&(f.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,f.sheenRoughnessMapTransform))),p.clearcoat>0&&(f.clearcoat.value=p.clearcoat,f.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(f.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,f.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(f.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Qe&&f.clearcoatNormalScale.value.negate())),p.dispersion>0&&(f.dispersion.value=p.dispersion),p.retroreflectivity>0&&(f.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(f.iridescence.value=p.iridescence,f.iridescenceIOR.value=p.iridescenceIOR,f.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(f.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,f.iridescenceMapTransform)),p.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),p.transmission>0&&(f.transmission.value=p.transmission,f.transmissionSamplerMap.value=x.texture,f.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(f.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,f.transmissionMapTransform)),f.thickness.value=p.thickness,p.thicknessMap&&(f.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=p.attenuationDistance,f.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(f.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(f.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=p.specularIntensity,f.specularColor.value.copy(p.specularColor),p.specularColorMap&&(f.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,f.specularColorMapTransform)),p.specularIntensityMap&&(f.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,f.specularIntensityMapTransform))}function m(f,p){p.matcap&&(f.matcap.value=p.matcap)}function y(f,p){let x=t.get(p).light;f.referencePosition.value.setFromMatrixPosition(x.matrixWorld),f.nearDistance.value=x.shadow.camera.near,f.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function nx(i,t,e,n){let s={},r={};function o(x,M){let _=M.program;n.uniformBlockBinding(x,_,s[x.id])}function l(x,M){let _=s[x.id];_===void 0&&(m(x),_=a(x),s[x.id]=_,x.addEventListener("dispose",f));let w=M.program;n.updateUBOMapping(x,w);let S=t.render.frame;r[x.id]!==S&&(c(x),r[x.id]=S)}function a(x){let M=i.createBuffer(),_=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,_,w),i.bindBuffer(i.UNIFORM_BUFFER,null),M}function c(x){let M=s[x.id],_=x.uniforms,w=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let S=0,v=_.length;S<v;S++){let T=_[S];if(Array.isArray(T))for(let z=0,F=T.length;z<F;z++)u(T[z],S,z,w);else u(T,S,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(x,M,_,w){if(d(x,M,_,w)===!0){let S=x.__offset,v=x.value;if(Array.isArray(v)){let T=0;for(let z=0;z<v.length;z++){let F=v[z],G=y(F,!0);h(F,x.__data,T),T+=G.storage/Float32Array.BYTES_PER_ELEMENT}}else h(v,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,x.__data)}}function h(x,M,_){typeof x=="number"||typeof x=="boolean"?M[_]=x:x.isMatrix3?(M[_]=x.elements[0],M[_+1]=x.elements[1],M[_+2]=x.elements[2],M[_+3]=0,M[_+4]=x.elements[3],M[_+5]=x.elements[4],M[_+6]=x.elements[5],M[_+7]=0,M[_+8]=x.elements[6],M[_+9]=x.elements[7],M[_+10]=x.elements[8],M[_+11]=0):ArrayBuffer.isView(x)?M.set(x.subarray(0,M.length-_),_):x.toArray(M,_)}function d(x,M,_,w){let S=x.value,v=M+"_"+_;if(Array.isArray(S)){w[v]===void 0&&(w[v]=[]);let T=w[v],z=!1;for(let F=0;F<S.length;F++)g(S[F],T,F)===!0&&(z=!0);return z}return g(S,w,v)}function g(x,M,_){if(M[_]===void 0)return typeof x=="number"||typeof x=="boolean"?M[_]=x:ArrayBuffer.isView(x)?M[_]=x.slice():M[_]=x.clone(),!0;{let w=M[_];if(typeof x=="number"||typeof x=="boolean"){if(w!==x)return M[_]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(w.equals(x)===!1)return w.copy(x),!0}}return!1}function m(x){let M=x.uniforms,_=0,w=16;for(let v=0,T=M.length;v<T;v++){let z=Array.isArray(M[v])?M[v]:[M[v]];for(let F=0,G=z.length;F<G;F++){let q=z[F],N=Array.isArray(q.value)?q.value:[q.value],I=Array.isArray(M[v])||Array.isArray(q.value),k=_;for(let V=0,b=N.length;V<b;V++){let R=N[V],C=y(R,I),P=_%w,U=P%C.boundary,O=P+U;_+=U,O!==0&&w-O<C.storage&&(_+=w-O),V===0&&(k=_),_+=C.storage}let X=q.type==="int"?Int32Array:q.type==="uint"?Uint32Array:Float32Array;q.__data=new X((_-k)/Float32Array.BYTES_PER_ELEMENT),q.__offset=k}}let S=_%w;return S>0&&(_+=w-S),x.__size=_,x.__cache={},this}function y(x,M){let _={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(_.boundary=4,_.storage=4):x.isVector2?(_.boundary=8,_.storage=8):x.isVector3||x.isColor?(_.boundary=16,_.storage=12):x.isVector4?(_.boundary=16,_.storage=16):x.isMatrix3?(_.boundary=16,_.storage=48):x.isMatrix4?(_.boundary=16,_.storage=64):x.isTexture?Wt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(_.boundary=16,_.storage=x.byteLength):Wt("WebGLRenderer: Unsupported uniform value type.",x),M===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function f(x){let M=x.target;M.removeEventListener("dispose",f),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(let x in s)i.deleteBuffer(s[x]);s={},r={}}return{bind:o,update:l,dispose:p}}var ix=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Si=null;function sx(){return Si===null&&(Si=new Cr(ix,16,16,Qi,tn),Si.name="DFG_LUT",Si.minFilter=_e,Si.magFilter=_e,Si.wrapS=$e,Si.wrapT=$e,Si.generateMipmaps=!1,Si.needsUpdate=!0),Si}var cl=class{constructor(t={}){let{canvas:e=Zu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:l=!1,premultipliedAlpha:a=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:g=_n}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let y=g,f=new Set([Ea,wa,Ta]),p=new Set([_n,Oe,nr,_s,Ma,Sa]),x=new Uint32Array(4),M=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,S=null,v=[],T=[],z=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Wn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let F=this,G=!1,q=null,N=null,I=null,k=null;this._outputColorSpace=Nn;let X=0,V=0,b=null,R=-1,C=null,P=new $t,U=new $t,O=null,D=new kt(0),H=0,J=e.width,Q=e.height,Z=1,et=null,at=null,ot=new $t(0,0,J,Q),Et=new $t(0,0,J,Q),Rt=!1,St=new vs,Zt=new na,Xt=!1,de=!1,le=new Yt,Ut=new K,se=new $t,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ke=!1;function Pn(){return b===null?Z:1}let Y=n;function kn(A,W){return e.getContext(A,W)}let Ce,Pe,vt,We,Ht,Jt,L,E,$,ct,lt,mt,xt,st,rt,gt,Ct,B,it,ht,dt,Mt,bt;try{let A={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:a,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",te,!1),e.addEventListener("webglcontextrestored",Dt,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),Y===null){let W="webgl2";if(Y=kn(W,A),Y===null)throw kn(W)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Gt()}catch(A){throw e.removeEventListener("webglcontextlost",te,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),Vt("WebGLRenderer: "+A.message),A}function Gt(){Ce=new mg(Y),Ce.init(),dt=new $v(Y,Ce),Pe=new sg(Y,Ce,t,dt),vt=new Kv(Y,Ce),Pe.reversedDepthBuffer&&d&&vt.buffers.depth.setReversed(!0),N=Y.createFramebuffer(),I=Y.createFramebuffer(),k=Y.createFramebuffer(),We=new xg(Y),Ht=new Fv,Jt=new Jv(Y,Ce,vt,Ht,Pe,dt,We),L=new pg(F),E=new vp(Y),Mt=new ng(Y,E),$=new gg(Y,E,We,Mt),ct=new yg(Y,$,E,Mt,We),B=new _g(Y,Pe,Jt),rt=new rg(Ht),lt=new Dv(F,L,Ce,Pe,Mt,rt),mt=new ex(F,Ht),xt=new Ov,st=new Vv(Ce),Ct=new eg(F,L,vt,ct,m,a),gt=new Zv(F,ct,Pe),bt=new nx(Y,We,Pe,vt),it=new ig(Y,Ce,We),ht=new vg(Y,Ce,We),We.programs=lt.programs,F.capabilities=Pe,F.extensions=Ce,F.properties=Ht,F.renderLists=xt,F.shadowMap=gt,F.state=vt,F.info=We}y!==_n&&(z=new Sg(y,e.width,e.height,l,s,r));let ut=new fh(F,Y);this.xr=ut,this.getContext=function(){return Y},this.getContextAttributes=function(){return Y.getContextAttributes()},this.forceContextLoss=function(){let A=Ce.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Ce.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(A){A===void 0||A===Z||(Z=A,this.setSize(J,Q,!1))},this.getSize=function(A){return A.set(J,Q)},this.setSize=function(A,W,nt=!0){if(ut.isPresenting){Wt("WebGLRenderer: Can't change size while VR device is presenting.");return}J=A,Q=W,e.width=Math.floor(A*Z),e.height=Math.floor(W*Z),nt===!0&&(e.style.width=A+"px",e.style.height=W+"px"),z!==null&&z.setSize(e.width,e.height),this.setViewport(0,0,A,W)},this.getDrawingBufferSize=function(A){return A.set(J*Z,Q*Z).floor()},this.setDrawingBufferSize=function(A,W,nt){J=A,Q=W,Z=nt,e.width=Math.floor(A*nt),e.height=Math.floor(W*nt),z!==null&&z.setSize(e.width,e.height),this.setViewport(0,0,A,W)},this.setEffects=function(A){if(y===_n){Vt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let W=0;W<A.length;W++)if(A[W].isOutputPass===!0){Wt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}z.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(P)},this.getViewport=function(A){return A.copy(ot)},this.setViewport=function(A,W,nt,j){A.isVector4?ot.set(A.x,A.y,A.z,A.w):ot.set(A,W,nt,j),vt.viewport(P.copy(ot).multiplyScalar(Pn()).round())},this.getScissor=function(A){return A.copy(Et)},this.setScissor=function(A,W,nt,j){A.isVector4?Et.set(A.x,A.y,A.z,A.w):Et.set(A,W,nt,j),vt.scissor(U.copy(Et).multiplyScalar(Pn()).round())},this.getScissorTest=function(){return Rt},this.setScissorTest=function(A){vt.setScissorTest(Rt=A)},this.setOpaqueSort=function(A){et=A},this.setTransparentSort=function(A){at=A},this.getClearColor=function(A){return A.copy(Ct.getClearColor())},this.setClearColor=function(){Ct.setClearColor(...arguments)},this.getClearAlpha=function(){return Ct.getClearAlpha()},this.setClearAlpha=function(){Ct.setClearAlpha(...arguments)},this.clear=function(A=!0,W=!0,nt=!0){let j=0;if(A){let tt=!1;if(b!==null){let _t=b.texture.format;tt=f.has(_t)}if(tt){let _t=b.texture.type,Pt=p.has(_t),yt=Ct.getClearColor(),At=Ct.getClearAlpha(),Bt=yt.r,qt=yt.g,ce=yt.b;Pt?(x[0]=Bt,x[1]=qt,x[2]=ce,x[3]=At,Y.clearBufferuiv(Y.COLOR,0,x)):(M[0]=Bt,M[1]=qt,M[2]=ce,M[3]=At,Y.clearBufferiv(Y.COLOR,0,M))}else j|=Y.COLOR_BUFFER_BIT}W&&(j|=Y.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),nt&&(j|=Y.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),j!==0&&Y.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),q=A},this.dispose=function(){e.removeEventListener("webglcontextlost",te,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),z!==null&&z.dispose(),Ct.dispose(),xt.dispose(),st.dispose(),Jt.dispose(),Ht.dispose(),L.dispose(),ct.dispose(),$.dispose(),Mt.dispose(),bt.dispose(),lt.dispose(),ut.dispose(),ut.removeEventListener("sessionstart",Nh),ut.removeEventListener("sessionend",Dh),as.stop()};function te(A){A.preventDefault(),qc("WebGLRenderer: Context Lost."),G=!0}function Dt(){qc("WebGLRenderer: Context Restored."),G=!1;let A=We.autoReset,W=gt.enabled,nt=gt.autoUpdate,j=gt.needsUpdate,tt=gt.type;Gt(),We.autoReset=A,gt.enabled=W,gt.autoUpdate=nt,gt.needsUpdate=j,gt.type=tt}function Tt(A){Vt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function ee(A){let W=A.target;W.removeEventListener("dispose",ee),He(W)}function He(A){Jn(A),Ht.remove(A)}function Jn(A){let W=Ht.get(A).programs;W!==void 0&&(W.forEach(function(nt){lt.releaseProgram(nt)}),(A.isShaderMaterial||A.isNodeMaterial)&&lt.releaseShaderCache(A))}this.renderBufferDirect=function(A,W,nt,j,tt,_t){W===null&&(W=ve);let Pt=tt.isMesh&&tt.matrixWorld.determinantAffine()<0,yt=Af(A,W,nt,j,tt);vt.setMaterial(j,Pt);let At=nt.index,Bt=1;if(j.wireframe===!0){if(At=$.getWireframeAttribute(nt),At===void 0)return;Bt=2}let qt=nt.drawRange,ce=nt.attributes.position,Lt=qt.start*Bt,re=(qt.start+qt.count)*Bt;_t!==null&&(Lt=Math.max(Lt,_t.start*Bt),re=Math.min(re,(_t.start+_t.count)*Bt)),At!==null?(Lt=Math.max(Lt,0),re=Math.min(re,At.count)):ce!=null&&(Lt=Math.max(Lt,0),re=Math.min(re,ce.count));let Fe=re-Lt;if(Fe<0||Fe===1/0)return;Mt.setup(tt,j,yt,nt,At);let be,Me=it;if(At!==null&&(be=E.get(At),Me=ht,Me.setIndex(be)),tt.isMesh)j.wireframe===!0?(vt.setLineWidth(j.wireframeLinewidth*Pn()),Me.setMode(Y.LINES)):Me.setMode(Y.TRIANGLES);else if(tt.isLine){let an=j.linewidth;an===void 0&&(an=1),vt.setLineWidth(an*Pn()),tt.isLineSegments?Me.setMode(Y.LINES):tt.isLineLoop?Me.setMode(Y.LINE_LOOP):Me.setMode(Y.LINE_STRIP)}else tt.isPoints?Me.setMode(Y.POINTS):tt.isSprite&&Me.setMode(Y.TRIANGLES);if(tt.isBatchedMesh)if(Ce.get("WEBGL_multi_draw"))Me.renderMultiDraw(tt._multiDrawStarts,tt._multiDrawCounts,tt._multiDrawCount);else{let an=tt._multiDrawStarts,It=tt._multiDrawCounts,mn=tt._multiDrawCount,ge=At?E.get(At).bytesPerElement:1,ls=Ht.get(j).currentProgram.getUniforms();for(let ln=0;ln<mn;ln++)ls.setValue(Y,"_gl_DrawID",ln),Me.render(an[ln]/ge,It[ln])}else if(tt.isInstancedMesh)Me.renderInstances(Lt,Fe,tt.count);else if(nt.isInstancedBufferGeometry){let an=nt._maxInstanceCount!==void 0?nt._maxInstanceCount:1/0,It=Math.min(nt.instanceCount,an);Me.renderInstances(Lt,Fe,It)}else Me.render(Lt,Fe)};function Lh(A,W,nt,j){q!==null&&A.isNodeMaterial&&q.setObject(j,A),Xt===!0&&rt.setState(A,nt,!1),A.transparent===!0&&A.side===Ne&&A.forceSinglePass===!1?(A.side=Qe,A.needsUpdate=!0,fr(A,W,j),A.side=yi,A.needsUpdate=!0,fr(A,W,j),A.side=Ne):fr(A,W,j)}this.compile=function(A,W,nt=null){nt===null&&(nt=A),q!==null&&q.renderStart(A,W,nt),S=st.get(nt),S.init(W),T.push(S),nt.traverseVisible(function(tt){tt.isLight&&tt.layers.test(W.layers)&&(S.pushLight(tt),tt.castShadow&&S.pushShadow(tt))}),A!==nt&&A.traverseVisible(function(tt){tt.isLight&&tt.layers.test(W.layers)&&(S.pushLight(tt),tt.castShadow&&S.pushShadow(tt))}),S.setupLights(),q!==null&&q.updateLights(S.state.lightsArray),de=this.localClippingEnabled,Xt=rt.init(this.clippingPlanes,de),Xt===!0&&rt.setGlobalState(this.clippingPlanes,W),q!==null&&gt.render(S.state.shadowsArray,nt,W);let j=new Set;return A.traverse(function(tt){if(!(tt.isMesh||tt.isPoints||tt.isLine||tt.isSprite))return;let _t=tt.material;if(_t)if(Array.isArray(_t))for(let Pt=0;Pt<_t.length;Pt++){let yt=_t[Pt];Lh(yt,nt,W,tt),j.add(yt)}else Lh(_t,nt,W,tt),j.add(_t)}),S=T.pop(),q!==null&&q.renderEnd(),j},this.compileAsync=function(A,W,nt=null){let j=this.compile(A,W,nt);return new Promise(tt=>{function _t(){if(j.forEach(function(Pt){let At=Ht.get(Pt).currentProgram;(At===void 0||At.isReady())&&j.delete(Pt)}),j.size===0){tt(A);return}setTimeout(_t,10)}Ce.get("KHR_parallel_shader_compile")!==null?_t():setTimeout(_t,10)})};let kl=null;function wf(A){kl&&kl(A)}function Nh(){as.stop()}function Dh(){as.start()}let as=new bd;as.setAnimationLoop(wf),typeof self<"u"&&as.setContext(self),this.setAnimationLoop=function(A){kl=A,ut.setAnimationLoop(A),A===null?as.stop():as.start()},ut.addEventListener("sessionstart",Nh),ut.addEventListener("sessionend",Dh),this.render=function(A,W){if(W!==void 0&&W.isCamera!==!0){Vt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(G===!0)return;q!==null&&q.renderStart(A,W);let nt=ut.enabled===!0&&ut.isPresenting===!0,j=z!==null&&(b===null||nt)&&z.begin(F,b);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),W.parent===null&&W.matrixWorldAutoUpdate===!0&&W.updateMatrixWorld(),ut.enabled===!0&&ut.isPresenting===!0&&(z===null||z.isCompositing()===!1)&&(ut.cameraAutoUpdate===!0&&ut.updateCamera(W),W=ut.getCamera()),A.isScene===!0&&A.onBeforeRender(F,A,W,b),S=st.get(A,T.length),S.init(W),S.state.textureUnits=Jt.getTextureUnits(),T.push(S),le.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),W.isArrayCamera?Zt.setFromArrayCamera(W):St.setFromProjectionMatrix(le,Gn,W.reversedDepth),de=this.localClippingEnabled,Xt=rt.init(this.clippingPlanes,de),w=xt.get(A,v.length),w.init(),v.push(w),this.info.render.frame++,ut.enabled===!0&&ut.isPresenting===!0){let Pt=F.xr.getDepthSensingMesh();Pt!==null&&Hl(Pt,W,-1/0,F.sortObjects)}Hl(A,W,0,F.sortObjects),w.finish(),q!==null&&q.updateLights(S.state.lightsArray),F.sortObjects===!0&&w.sort(et,at),Ke=ut.enabled===!1||ut.isPresenting===!1||ut.hasDepthSensing()===!1,Ke&&Ct.addToRenderList(w,A),this.info.autoReset===!0&&this.info.reset(),Xt===!0&&rt.beginShadows();let tt=S.state.shadowsArray;if(gt.render(tt,A,W),Xt===!0&&rt.endShadows(),(j&&z.hasRenderPass())===!1){let Pt=w.opaque,yt=w.transmissive;if(S.setupLights(),W.isArrayCamera){let At=W.cameras;if(yt.length>0)for(let Bt=0,qt=At.length;Bt<qt;Bt++){let ce=At[Bt];Uh(Pt,yt,A,ce)}Ke&&Ct.render(A);for(let Bt=0,qt=At.length;Bt<qt;Bt++){let ce=At[Bt];Fh(w,A,ce,ce.viewport)}}else yt.length>0&&Uh(Pt,yt,A,W),Ke&&Ct.render(A),Fh(w,A,W)}b!==null&&V===0&&(Jt.updateMultisampleRenderTarget(b),Jt.updateRenderTargetMipmap(b)),j&&z.end(F),A.isScene===!0&&A.onAfterRender(F,A,W),Mt.resetDefaultState(),R=-1,C=null,T.pop(),T.length>0?(S=T[T.length-1],Jt.setTextureUnits(S.state.textureUnits),Xt===!0&&rt.setGlobalState(F.clippingPlanes,S.state.camera)):S=null,v.pop(),v.length>0?w=v[v.length-1]:w=null,q!==null&&q.renderEnd()};function Hl(A,W,nt,j){if(A.visible===!1)return;if(A.layers.test(W.layers)){if(A.isGroup)nt=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(W);else if(A.isLight)S.pushLight(A),A.castShadow&&S.pushShadow(A);else if(A.isSprite){let Pt=W.isArrayCamera?Zt:St;if(!A.frustumCulled||A.intersectsFrustum(Pt)){j&&se.setFromMatrixPosition(A.matrixWorld).applyMatrix4(le);let yt=ct.update(A),At=A.material;At.visible&&w.push(A,yt,At,nt,se.z,null,W)}}else if(A.isMesh||A.isLine||A.isPoints){let Pt=W.isArrayCamera?Zt:St;if(!A.frustumCulled||A.intersectsFrustum(Pt)){let yt=ct.update(A),At=A.material;if(j&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),se.copy(A.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),se.copy(yt.boundingSphere.center)),se.applyMatrix4(A.matrixWorld).applyMatrix4(le)),Array.isArray(At)){let Bt=yt.groups;for(let qt=0,ce=Bt.length;qt<ce;qt++){let Lt=Bt[qt],re=At[Lt.materialIndex];re&&re.visible&&w.push(A,yt,re,nt,se.z,Lt,W)}}else At.visible&&w.push(A,yt,At,nt,se.z,null,W)}}}let _t=A.children;for(let Pt=0,yt=_t.length;Pt<yt;Pt++)Hl(_t[Pt],W,nt,j)}function Fh(A,W,nt,j){let{opaque:tt,transmissive:_t,transparent:Pt}=A;S.setupLightsView(nt),Xt===!0&&rt.setGlobalState(F.clippingPlanes,nt),j&&vt.viewport(P.copy(j)),tt.length>0&&ho(tt,W,nt),_t.length>0&&ho(_t,W,nt),Pt.length>0&&ho(Pt,W,nt),vt.buffers.depth.setTest(!0),vt.buffers.depth.setMask(!0),vt.buffers.color.setMask(!0),vt.setPolygonOffset(!1)}function Uh(A,W,nt,j){if((nt.isScene===!0?nt.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[j.id]===void 0){let Lt=Ce.has("EXT_color_buffer_half_float")||Ce.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[j.id]=new Le(1,1,{generateMipmaps:!0,type:Lt?tn:_n,minFilter:un,samples:Math.max(4,Pe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:oe.workingColorSpace})}let _t=S.state.transmissionRenderTarget[j.id],Pt=j.viewport||P;_t.setSize(Pt.z*F.transmissionResolutionScale,Pt.w*F.transmissionResolutionScale);let yt=F.getRenderTarget(),At=F.getActiveCubeFace(),Bt=F.getActiveMipmapLevel();F.setRenderTarget(_t),F.getClearColor(D),H=F.getClearAlpha(),H<1&&F.setClearColor(16777215,.5),F.clear(),Ke&&Ct.render(nt);let qt=F.toneMapping;F.toneMapping=Wn;let ce=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),S.setupLightsView(j),Xt===!0&&rt.setGlobalState(F.clippingPlanes,j),ho(A,nt,j),Jt.updateMultisampleRenderTarget(_t),Jt.updateRenderTargetMipmap(_t),Ce.has("WEBGL_multisampled_render_to_texture")===!1){let Lt=!1;for(let re=0,Fe=W.length;re<Fe;re++){let be=W[re],{object:Me,geometry:an,material:It,group:mn}=be;if(It.side===Ne&&Me.layers.test(j.layers)){let ge=It.side;It.side=Qe,It.needsUpdate=!0,Oh(Me,nt,j,an,It,mn),It.side=ge,It.needsUpdate=!0,Lt=!0}}Lt===!0&&(Jt.updateMultisampleRenderTarget(_t),Jt.updateRenderTargetMipmap(_t))}F.setRenderTarget(yt,At,Bt),F.setClearColor(D,H),ce!==void 0&&(j.viewport=ce),F.toneMapping=qt}function ho(A,W,nt){let j=W.isScene===!0?W.overrideMaterial:null;for(let tt=0,_t=A.length;tt<_t;tt++){let Pt=A[tt],{object:yt,geometry:At,group:Bt}=Pt,qt=Pt.material;qt.allowOverride===!0&&j!==null&&(qt=j),yt.layers.test(nt.layers)&&Oh(yt,W,nt,At,qt,Bt)}}function Oh(A,W,nt,j,tt,_t){q!==null&&tt.isNodeMaterial&&q.setObject(A,tt),A.onBeforeRender(F,W,nt,j,tt,_t),A.modelViewMatrix.multiplyMatrices(nt.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),tt.onBeforeRender(F,W,nt,j,A,_t),tt.transparent===!0&&tt.side===Ne&&tt.forceSinglePass===!1?(tt.side=Qe,tt.needsUpdate=!0,F.renderBufferDirect(nt,W,j,tt,A,_t),tt.side=yi,tt.needsUpdate=!0,F.renderBufferDirect(nt,W,j,tt,A,_t),tt.side=Ne):F.renderBufferDirect(nt,W,j,tt,A,_t),A.onAfterRender(F,W,nt,j,tt,_t)}function Bh(A){let W=0;for(let nt of A)nt.texture!==null&&W++;return W}function fr(A,W,nt){W.isScene!==!0&&(W=ve);let j=Ht.get(A),tt=S.state.lights,_t=S.state.shadowsArray,Pt=tt.state.version,yt=lt.getParameters(A,tt.state,_t,W,nt,S.state.lightProbeGridArray),At=lt.getProgramCacheKey(yt),Bt=j.programs;j.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?W.environment:null,j.fog=W.fog;let qt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;j.envMap=L.get(A.envMap||j.environment,qt),j.envMapRotation=j.environment!==null&&A.envMap===null?W.environmentRotation:A.envMapRotation,Bt===void 0&&(A.addEventListener("dispose",ee),Bt=new Map,j.programs=Bt,j.programVariants=new Map);let ce=Bt.get(At);if(ce!==void 0){if(j.currentProgram===ce&&j.lightsStateVersion===Pt)return kh(A,yt),ce}else yt.uniforms=lt.getUniforms(A),q!==null&&A.isNodeMaterial&&q.build(A,nt,yt),A.onBeforeCompile(yt,F),ce=lt.acquireProgram(yt,At),Bt.set(At,ce),j.uniforms=yt.uniforms;let Lt=j.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Lt.clippingPlanes=rt.uniform),kh(A,yt),j.needsLights=Cf(A),j.lightsStateVersion=Pt,j.needsLights&&(Lt.ambientLightColor.value=tt.state.ambient,Lt.sunLights.value=tt.state.sun,Lt.sunLightShadows.value=tt.state.sunShadow,Lt.directionalLights.value=tt.state.directional,Lt.directionalLightShadows.value=tt.state.directionalShadow,Lt.spotLights.value=tt.state.spot,Lt.spotLightShadows.value=tt.state.spotShadow,Lt.rectAreaLights.value=tt.state.rectArea,Lt.ltc_1.value=tt.state.rectAreaLTC1,Lt.ltc_2.value=tt.state.rectAreaLTC2,Lt.pointLights.value=tt.state.point,Lt.pointLightShadows.value=tt.state.pointShadow,Lt.hemisphereLights.value=tt.state.hemi,Lt.sunShadowMatrix.value=tt.state.sunShadowMatrix,Lt.sunShadowCascade.value=tt.state.sunShadowCascade,Lt.directionalShadowMatrix.value=tt.state.directionalShadowMatrix,Lt.spotLightMatrix.value=tt.state.spotLightMatrix,Lt.spotLightMap.value=tt.state.spotLightMap,Lt.pointShadowMatrix.value=tt.state.pointShadowMatrix),j.numLightProbeGrids=Bh(S.state.lightProbeGridArray),j.currentProgram=ce,j.uniformsList=null,ce}function Ef(A,W,nt,j,tt){let _t=Ht.get(A),Pt=_t.currentProgram.id+","+j+","+tt,yt=_t.programVariants.get(Pt);return yt===void 0?(yt=fr(A,W,nt),_t.programVariants.set(Pt,yt)):(_t.currentProgram=yt,_t.uniformsList=null,_t.outputColorSpace=j,_t.toneMapping=tt),yt}function zh(A){if(A.uniformsList===null){let W=A.currentProgram.getUniforms();A.uniformsList=ir.seqWithValue(W.seq,A.uniforms)}return A.uniformsList}function kh(A,W){let nt=Ht.get(A);nt.outputColorSpace=W.outputColorSpace,nt.batching=W.batching,nt.batchingColor=W.batchingColor,nt.instancing=W.instancing,nt.instancingColor=W.instancingColor,nt.instancingMorph=W.instancingMorph,nt.skinning=W.skinning,nt.morphTargets=W.morphTargets,nt.morphNormals=W.morphNormals,nt.morphColors=W.morphColors,nt.morphTargetsCount=W.morphTargetsCount,nt.numClippingPlanes=W.numClippingPlanes,nt.numIntersection=W.numClipIntersection,nt.vertexAlphas=W.vertexAlphas,nt.vertexTangents=W.vertexTangents,nt.toneMapping=W.toneMapping}function Af(A,W,nt,j,tt){W.isScene!==!0&&(W=ve),Jt.resetTextureUnits();let _t=W.fog,Pt=j.isMeshStandardMaterial||j.isMeshLambertMaterial||j.isMeshPhongMaterial?W.environment:null,yt=b===null?F.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:oe.workingColorSpace,At=j.isMeshStandardMaterial||j.isMeshLambertMaterial&&!j.envMap||j.isMeshPhongMaterial&&!j.envMap,Bt=L.get(j.envMap||Pt,At),qt=j.vertexColors===!0&&!!nt.attributes.color&&nt.attributes.color.itemSize===4,ce=!!nt.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),Lt=!!nt.morphAttributes.position,re=!!nt.morphAttributes.normal,Fe=!!nt.morphAttributes.color,be=Wn;j.toneMapped&&(b===null||b.isXRRenderTarget===!0)&&(be=F.toneMapping);let Me=nt.morphAttributes.position||nt.morphAttributes.normal||nt.morphAttributes.color,an=Me!==void 0?Me.length:0,It=Ht.get(j),mn=S.state.lights;if(Xt===!0&&(de===!0||A!==C)){let we=A===C&&j.id===R;rt.setState(j,A,we)}let ge=!1,ls=!1;j.version===It.__version?It.needsLights&&It.lightsStateVersion!==mn.state.version||tt.isBatchedMesh&&It.batching===!1||!tt.isBatchedMesh&&It.batching===!0||tt.isBatchedMesh&&It.batchingColor===!0&&tt._colorsTexture===null||tt.isBatchedMesh&&It.batchingColor===!1&&tt._colorsTexture!==null||tt.isInstancedMesh&&It.instancing===!1||!tt.isInstancedMesh&&It.instancing===!0||tt.isSkinnedMesh&&It.skinning===!1||!tt.isSkinnedMesh&&It.skinning===!0||tt.isInstancedMesh&&It.instancingColor===!0&&tt.instanceColor===null||tt.isInstancedMesh&&It.instancingColor===!1&&tt.instanceColor!==null||tt.isInstancedMesh&&It.instancingMorph===!0&&tt.morphTexture===null||tt.isInstancedMesh&&It.instancingMorph===!1&&tt.morphTexture!==null||It.envMap!==Bt||j.fog===!0&&It.fog!==_t||It.numClippingPlanes!==void 0&&(It.numClippingPlanes!==rt.numPlanes||It.numIntersection!==rt.numIntersection)||It.vertexAlphas!==qt||It.vertexTangents!==ce||It.morphTargets!==Lt||It.morphNormals!==re||It.morphColors!==Fe||It.morphTargetsCount!==an||It.numLightProbeGrids!==Bh(S.state.lightProbeGridArray)?ge=!0:(It.outputColorSpace!==yt||It.toneMapping!==be)&&(ls=!0):(ge=!0,It.__version=j.version);let ln=It.currentProgram;(ge===!0||ls===!0)&&(ln=ls===!0?Ef(j,W,tt,yt,be):fr(j,W,tt),q&&j.isNodeMaterial&&q.onUpdateProgram(j,ln,It));let uo=!1,ki=!1,cs=!1,fe=ln.getUniforms(),Je=It.uniforms;if(vt.useProgram(ln.program)&&(uo=!0,ki=!0,cs=!0),j.id!==R&&(R=j.id,ki=!0),uo||C!==A){vt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),fe.setValue(Y,"projectionMatrix",A.projectionMatrix),fe.setValue(Y,"viewMatrix",A.matrixWorldInverse);let qe=fe.map.cameraPosition;qe!==void 0&&qe.setValue(Y,Ut.setFromMatrixPosition(A.matrixWorld)),Pe.logarithmicDepthBuffer&&fe.setValue(Y,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&fe.setValue(Y,"isOrthographic",A.isOrthographicCamera===!0),C!==A&&(C=A,ki=!0,cs=!0)}if(It.needsLights&&(mn.state.sunShadowMap.length>0&&fe.setValue(Y,"sunShadowMap",mn.state.sunShadowMap,Jt),mn.state.directionalShadowMap.length>0&&fe.setValue(Y,"directionalShadowMap",mn.state.directionalShadowMap,Jt),mn.state.spotShadowMap.length>0&&fe.setValue(Y,"spotShadowMap",mn.state.spotShadowMap,Jt),mn.state.pointShadowMap.length>0&&fe.setValue(Y,"pointShadowMap",mn.state.pointShadowMap,Jt)),tt.isSkinnedMesh){fe.setOptional(Y,tt,"bindMatrix"),fe.setOptional(Y,tt,"bindMatrixInverse");let we=tt.skeleton;we&&(we.boneTexture===null&&we.computeBoneTexture(),fe.setValue(Y,"boneTexture",we.boneTexture,Jt))}tt.isBatchedMesh&&(fe.setOptional(Y,tt,"batchingTexture"),fe.setValue(Y,"batchingTexture",tt._matricesTexture,Jt),fe.setOptional(Y,tt,"batchingIdTexture"),fe.setValue(Y,"batchingIdTexture",tt._indirectTexture,Jt),fe.setOptional(Y,tt,"batchingColorTexture"),tt._colorsTexture!==null&&fe.setValue(Y,"batchingColorTexture",tt._colorsTexture,Jt));let $n=nt.morphAttributes;if(($n.position!==void 0||$n.normal!==void 0||$n.color!==void 0)&&B.update(tt,nt,ln),(ki||It.receiveShadow!==tt.receiveShadow)&&(It.receiveShadow=tt.receiveShadow,fe.setValue(Y,"receiveShadow",tt.receiveShadow)),(j.isMeshStandardMaterial||j.isMeshLambertMaterial||j.isMeshPhongMaterial)&&j.envMap===null&&W.environment!==null&&(Je.envMapIntensity.value=W.environmentIntensity),Je.dfgLUT!==void 0&&(Je.dfgLUT.value=sx()),ki){if(fe.setValue(Y,"toneMappingExposure",F.toneMappingExposure),It.needsLights&&Rf(Je,cs),_t&&j.fog===!0&&mt.refreshFogUniforms(Je,_t),mt.refreshMaterialUniforms(Je,j,Z,Q,S.state.transmissionRenderTarget[A.id]),It.needsLights&&It.numLightProbeGrids>0){let we=_,qe=0;for(let ci of S.state.lightProbeGridArray)ci.texture!==null&&(we.textures[qe]=ci.texture,we.min[qe]=ci.boundingBox.min,we.max[qe]=ci.boundingBox.max,we.resolution[qe]=ci.resolution,we.intensity[qe]=ci.intensity,qe++);for(let ci in we)we[ci].length=qe;Je.probesSH.value=we.textures,Je.probesMin.value=we.min,Je.probesMax.value=we.max,Je.probesResolution.value=we.resolution,Je.probesIntensity.value=we.intensity}ir.upload(Y,zh(It),Je,Jt)}if(j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(ir.upload(Y,zh(It),Je,Jt),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&fe.setValue(Y,"center",tt.center),fe.setValue(Y,"modelViewMatrix",tt.modelViewMatrix),fe.setValue(Y,"normalMatrix",tt.normalMatrix),fe.setValue(Y,"modelMatrix",tt.matrixWorld),j.uniformsGroups!==void 0){let we=j.uniformsGroups;for(let qe=0,ci=we.length;qe<ci;qe++){let Gh=we[qe];bt.update(Gh,ln),bt.bind(Gh,ln)}}return ln}function Rf(A,W){A.ambientLightColor.needsUpdate=W,A.sunLights.needsUpdate=W,A.sunLightShadows.needsUpdate=W,A.directionalLights.needsUpdate=W,A.directionalLightShadows.needsUpdate=W,A.pointLights.needsUpdate=W,A.pointLightShadows.needsUpdate=W,A.spotLights.needsUpdate=W,A.spotLightShadows.needsUpdate=W,A.rectAreaLights.needsUpdate=W,A.hemisphereLights.needsUpdate=W}function Cf(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(A,W,nt){let j=Ht.get(A);j.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,j.__autoAllocateDepthBuffer===!1&&(j.__useRenderToTexture=!1),Ht.get(A.texture).__webglTexture=W,Ht.get(A.depthTexture).__webglTexture=j.__autoAllocateDepthBuffer?void 0:nt,j.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,W){let nt=Ht.get(A);nt.__webglFramebuffer=W,nt.__useDefaultFramebuffer=W===void 0},this.setRenderTarget=function(A,W=0,nt=0){b=A,X=W,V=nt;let j=null,tt=!1,_t=!1;if(A){let yt=Ht.get(A);if(yt.__useDefaultFramebuffer!==void 0){vt.bindFramebuffer(Y.FRAMEBUFFER,yt.__webglFramebuffer),P.copy(A.viewport),U.copy(A.scissor),O=A.scissorTest,vt.viewport(P),vt.scissor(U),vt.setScissorTest(O),R=-1;return}else if(yt.__webglFramebuffer===void 0)Jt.setupRenderTarget(A);else if(yt.__hasExternalTextures)Jt.rebindTextures(A,Ht.get(A.texture).__webglTexture,Ht.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let qt=A.depthTexture;if(yt.__boundDepthTexture!==qt){if(qt!==null&&Ht.has(qt)&&(A.width!==qt.image.width||A.height!==qt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Jt.setupDepthRenderbuffer(A)}}let At=A.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(_t=!0);let Bt=Ht.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Bt[W])?j=Bt[W][nt]:j=Bt[W],tt=!0):A.samples>0&&Jt.useMultisampledRTT(A)===!1?j=Ht.get(A).__webglMultisampledFramebuffer:Array.isArray(Bt)?j=Bt[nt]:j=Bt,P.copy(A.viewport),U.copy(A.scissor),O=A.scissorTest}else P.copy(ot).multiplyScalar(Z).round(),U.copy(Et).multiplyScalar(Z).round(),O=Rt;if(nt!==0&&(j=N),vt.bindFramebuffer(Y.FRAMEBUFFER,j)&&vt.drawBuffers(A,j),vt.viewport(P),vt.scissor(U),vt.setScissorTest(O),tt){let yt=Ht.get(A.texture);Y.framebufferTexture2D(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_CUBE_MAP_POSITIVE_X+W,yt.__webglTexture,nt)}else if(_t){let yt=W;for(let At=0;At<A.textures.length;At++){let Bt=Ht.get(A.textures[At]);Y.framebufferTextureLayer(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0+At,Bt.__webglTexture,nt,yt)}}else if(A!==null&&nt!==0){let yt=Ht.get(A.texture);Y.framebufferTexture2D(Y.FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_2D,yt.__webglTexture,nt)}R=-1};function Hh(A){let W=Ht.get(A);return(W.__readFormat!==A.format||W.__readType!==A.type)&&(W.__readFormat=A.format,W.__readType=A.type,W.__formatReadable=Pe.textureFormatReadable(A.format),W.__typeReadable=Pe.textureTypeReadable(A.type)),W}this.readRenderTargetPixels=function(A,W,nt,j,tt,_t,Pt,yt=0){if(!(A&&A.isWebGLRenderTarget)){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=Ht.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Pt!==void 0&&(At=At[Pt]),Array.isArray(At)&&(At=At[0]),At){let Bt=vt.getBoundFramebuffer(Y.READ_FRAMEBUFFER);vt.bindFramebuffer(Y.READ_FRAMEBUFFER,At);try{let qt=A.textures[yt],ce=qt.format,Lt=qt.type;A.textures.length>1&&Y.readBuffer(Y.COLOR_ATTACHMENT0+yt);let re=Hh(qt);if(re.__formatReadable===!1){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(re.__typeReadable===!1){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}W>=0&&W<=A.width-j&&nt>=0&&nt<=A.height-tt&&Y.readPixels(W,nt,j,tt,dt.convert(ce),dt.convert(Lt),_t)}finally{vt.bindFramebuffer(Y.READ_FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(A,W,nt,j,tt,_t,Pt,yt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=Ht.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Pt!==void 0&&(At=At[Pt]),Array.isArray(At)&&(At=At[0]),At)if(W>=0&&W<=A.width-j&&nt>=0&&nt<=A.height-tt){let Bt=vt.getBoundFramebuffer(Y.READ_FRAMEBUFFER);vt.bindFramebuffer(Y.READ_FRAMEBUFFER,At);let qt=A.textures[yt],ce=qt.format,Lt=qt.type;A.textures.length>1&&Y.readBuffer(Y.COLOR_ATTACHMENT0+yt);let re=Hh(qt);if(re.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(re.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Fe=Y.createBuffer();Y.bindBuffer(Y.PIXEL_PACK_BUFFER,Fe),Y.bufferData(Y.PIXEL_PACK_BUFFER,_t.byteLength,Y.STREAM_READ),Y.readPixels(W,nt,j,tt,dt.convert(ce),dt.convert(Lt),0),Y.bindBuffer(Y.PIXEL_PACK_BUFFER,null),vt.bindFramebuffer(Y.READ_FRAMEBUFFER,Bt);let be=Y.fenceSync(Y.SYNC_GPU_COMMANDS_COMPLETE,0);return Y.flush(),await Ju(Y,be,4),Y.bindBuffer(Y.PIXEL_PACK_BUFFER,Fe),Y.getBufferSubData(Y.PIXEL_PACK_BUFFER,0,_t),Y.bindBuffer(Y.PIXEL_PACK_BUFFER,null),Y.deleteBuffer(Fe),Y.deleteSync(be),_t}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,W=null,nt=0){let j=Math.pow(2,-nt),tt=Math.floor(A.image.width*j),_t=Math.floor(A.image.height*j),Pt=W!==null?W.x:0,yt=W!==null?W.y:0;Jt.setTexture2D(A,0),vt.activeTexture(Y.TEXTURE0),Y.copyTexSubImage2D(Y.TEXTURE_2D,nt,0,0,Pt,yt,tt,_t),vt.unbindTexture()},this.copyTextureToTexture=function(A,W,nt=null,j=null,tt=0,_t=0){let Pt,yt,At,Bt,qt,ce,Lt,re,Fe,be=A.isCompressedTexture?A.mipmaps[_t]:A.image;if(nt!==null)Pt=nt.max.x-nt.min.x,yt=nt.max.y-nt.min.y,At=nt.isBox3?nt.max.z-nt.min.z:1,Bt=nt.min.x,qt=nt.min.y,ce=nt.isBox3?nt.min.z:0;else{let fe=Math.pow(2,-tt);Pt=Math.floor(A.width*fe),yt=Math.floor(A.height*fe),A.isDataArrayTexture?At=be.depth:A.isData3DTexture?At=Math.floor(be.depth*fe):At=1,Bt=0,qt=0,ce=0}j!==null?(Lt=j.x,re=j.y,Fe=j.z):(Lt=0,re=0,Fe=0);let Me=dt.convert(W.format),an=dt.convert(W.type),It;W.isData3DTexture?(Jt.setTexture3D(W,0),It=Y.TEXTURE_3D):W.isDataArrayTexture||W.isCompressedArrayTexture?(Jt.setTexture2DArray(W,0),It=Y.TEXTURE_2D_ARRAY):(Jt.setTexture2D(W,0),It=Y.TEXTURE_2D),vt.activeTexture(Y.TEXTURE0),vt.pixelStorei(Y.UNPACK_FLIP_Y_WEBGL,W.flipY),vt.pixelStorei(Y.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),vt.pixelStorei(Y.UNPACK_ALIGNMENT,W.unpackAlignment);let mn=vt.getParameter(Y.UNPACK_ROW_LENGTH),ge=vt.getParameter(Y.UNPACK_IMAGE_HEIGHT),ls=vt.getParameter(Y.UNPACK_SKIP_PIXELS),ln=vt.getParameter(Y.UNPACK_SKIP_ROWS),uo=vt.getParameter(Y.UNPACK_SKIP_IMAGES);vt.pixelStorei(Y.UNPACK_ROW_LENGTH,be.width),vt.pixelStorei(Y.UNPACK_IMAGE_HEIGHT,be.height),vt.pixelStorei(Y.UNPACK_SKIP_PIXELS,Bt),vt.pixelStorei(Y.UNPACK_SKIP_ROWS,qt),vt.pixelStorei(Y.UNPACK_SKIP_IMAGES,ce);let ki=A.isDataArrayTexture||A.isData3DTexture,cs=W.isDataArrayTexture||W.isData3DTexture;if(A.isDepthTexture){let fe=Ht.get(A),Je=Ht.get(W),$n=Ht.get(fe.__renderTarget),we=Ht.get(Je.__renderTarget);vt.bindFramebuffer(Y.READ_FRAMEBUFFER,$n.__webglFramebuffer),vt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,we.__webglFramebuffer);for(let qe=0;qe<At;qe++)ki&&(Y.framebufferTextureLayer(Y.READ_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Ht.get(A).__webglTexture,tt,ce+qe),Y.framebufferTextureLayer(Y.DRAW_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Ht.get(W).__webglTexture,_t,Fe+qe)),Y.blitFramebuffer(Bt,qt,Bt+Pt,qt+yt,Lt,re,Lt+Pt,re+yt,Y.DEPTH_BUFFER_BIT,Y.NEAREST);vt.bindFramebuffer(Y.READ_FRAMEBUFFER,null),vt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,null)}else if(tt!==0||A.isRenderTargetTexture||Ht.has(A)){let fe=Ht.get(A),Je=Ht.get(W);vt.bindFramebuffer(Y.READ_FRAMEBUFFER,I),vt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,k);for(let $n=0;$n<At;$n++)ki?Y.framebufferTextureLayer(Y.READ_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,fe.__webglTexture,tt,ce+$n):Y.framebufferTexture2D(Y.READ_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_2D,fe.__webglTexture,tt),cs?Y.framebufferTextureLayer(Y.DRAW_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Je.__webglTexture,_t,Fe+$n):Y.framebufferTexture2D(Y.DRAW_FRAMEBUFFER,Y.COLOR_ATTACHMENT0,Y.TEXTURE_2D,Je.__webglTexture,_t),tt!==0?Y.blitFramebuffer(Bt,qt,Bt+Pt,qt+yt,Lt,re,Lt+Pt,re+yt,Y.COLOR_BUFFER_BIT,Y.NEAREST):cs?Y.copyTexSubImage3D(It,_t,Lt,re,Fe+$n,Bt,qt,Pt,yt):Y.copyTexSubImage2D(It,_t,Lt,re,Bt,qt,Pt,yt);vt.bindFramebuffer(Y.READ_FRAMEBUFFER,null),vt.bindFramebuffer(Y.DRAW_FRAMEBUFFER,null)}else cs?A.isDataTexture||A.isData3DTexture?Y.texSubImage3D(It,_t,Lt,re,Fe,Pt,yt,At,Me,an,be.data):W.isCompressedArrayTexture?Y.compressedTexSubImage3D(It,_t,Lt,re,Fe,be.width,be.height,At,Me,be.data):Y.texSubImage3D(It,_t,Lt,re,Fe,Pt,yt,At,Me,an,be):A.isDataTexture?Y.texSubImage2D(Y.TEXTURE_2D,_t,Lt,re,Pt,yt,Me,an,be.data):A.isCompressedTexture?Y.compressedTexSubImage2D(Y.TEXTURE_2D,_t,Lt,re,be.width,be.height,Me,be.data):Y.texSubImage2D(Y.TEXTURE_2D,_t,Lt,re,Pt,yt,Me,an,be);vt.pixelStorei(Y.UNPACK_ROW_LENGTH,mn),vt.pixelStorei(Y.UNPACK_IMAGE_HEIGHT,ge),vt.pixelStorei(Y.UNPACK_SKIP_PIXELS,ls),vt.pixelStorei(Y.UNPACK_SKIP_ROWS,ln),vt.pixelStorei(Y.UNPACK_SKIP_IMAGES,uo),_t===0&&W.generateMipmaps===!0&&W.mipmapsAutoUpdate===!0&&Y.generateMipmap(It),vt.unbindTexture()},this.initRenderTarget=function(A){Ht.get(A).__webglFramebuffer===void 0&&Jt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Jt.setTextureCube(A,0):A.isData3DTexture?Jt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Jt.setTexture2DArray(A,0):Jt.setTexture2D(A,0),vt.unbindTexture()},this.resetState=function(){X=0,V=0,b=null,vt.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};var ri=12,Jr=6,ft={uT:{value:0},uCam:{value:new K},uPush:{value:new $t},uTorch:{value:Array.from({length:ri},()=>new $t)},uTorchN:{value:0},uTorchCol:{value:new kt(1,.6,.29)},uShA:{value:Array.from({length:Jr},()=>new $t)},uShN:{value:0},tTorchSh:{value:null},uSunDir:{value:new K(0,1,0)},uSunCol:{value:new kt(0,0,0)},uSunIn:{value:-1e3},uSunMat:{value:new Yt},tSunSh:{value:null},tGobo:{value:null},uGoboX:{value:new $t},uGoboY:{value:new $t},uAmbUp:{value:new kt},uAmbDn:{value:new kt},uInAmb:{value:new kt},uBounce:{value:new $t},uBounceCol:{value:new kt},uPortal:{value:new $t(0,0,0,0)},uFog:{value:new $t(.06,.25,0,0)},uFogC0:{value:new kt},uFogC1:{value:new kt},uDoorZ:{value:-9.9},tNoise:{value:null},tStone:{value:null},tMacro:{value:null}},pe={gl:null,q:null},Dd=new wn;Dd.setAttribute("position",new Ae(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var Fd=new Ii,fl=new Nt(Dd);fl.frustumCulled=!1;var pl=new je;pl.add(fl);pl.matrixWorldAutoUpdate=!1;var Be=class{constructor(t,e={},n={}){this.u=e,this.mat=new Ie({vertexShader:"varying vec2 v; void main(){ v = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }",fragmentShader:`precision highp float; precision highp int; varying vec2 v;
`+t,uniforms:e,depthTest:!1,depthWrite:!1,defines:n.defines||{},blending:n.blending||Li,transparent:!!n.blending,premultipliedAlpha:!0}),n.blending===ii&&Object.assign(this.mat,n.blend)}run(t){fl.material=this.mat,pe.gl.setRenderTarget(t),pe.gl.render(pl,Fd)}},Ud={scene:pl,mesh:fl,cam:Fd};function Re(i,t,e={}){return new Le(Math.max(1,i|0),Math.max(1,t|0),{type:tn,format:An,depthBuffer:!1,minFilter:_e,magFilter:_e,generateMipmaps:!1,...e})}var ph=[],dl=[],qn=i=>{ph.push(i)},ts=(i,t,e)=>{let n=new Be(i,t,e);return dl.push(n.mat),n},Od=()=>dl;function Bd(){for(let i of ph)i();ph.length=0;for(let i of dl)i.dispose();dl.length=0}function oi(i,t,e,n={},s={}){let r=Re(i,t,{type:s.type||_n,format:s.format||An,generateMipmaps:s.mips!==!1,minFilter:s.mips===!1?_e:un,wrapS:s.wrap||Dn,wrapT:s.wrap||Dn});r.texture.anisotropy=s.aniso||(s.mips===!1?1:8);let o=ts(e,n,{defines:s.defines});return qn(()=>o.run(r)),r.texture}function Sn(i){return new Ie({vertexShader:i.vs,fragmentShader:i.fs,defines:i.defines||{},uniforms:{...ft,...i.uniforms||{}},side:i.side??yi,...i.opts||{}})}function jt(i){let t=i*2654435761>>>0||1,e=()=>{t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296};return e.r=(n,s)=>n+(s-n)*e(),e.pick=n=>n[Math.floor(e()*n.length)],e.sign=()=>e()<.5?-1:1,e}var fn=`
uvec3 pcg3(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h3(ivec2 p, float s){ return vec3(pcg3(uvec3(uint(p.x+4096),uint(p.y+4096),uint(s*17.)+7u))>>8u)/16777216.; }
ivec2 wrapi(ivec2 p, ivec2 per){ return ivec2((p.x%per.x+per.x)%per.x,(p.y%per.y+per.y)%per.y); }
float pn(vec2 x, vec2 per, float s){            // \uC8FC\uAE30 \uD384\uB9B0 \uB178\uC774\uC988 -1..1
  ivec2 i=ivec2(floor(x)), pr=ivec2(per); vec2 f=fract(x), u=f*f*f*(f*(f*6.-15.)+10.);
  #define GR(o) dot(normalize(h3(wrapi(i+ivec2 o,pr),s).xy*2.-1.+1e-4), f-vec2 o)
  return 1.5*mix(mix(GR((0,0)),GR((1,0)),u.x),mix(GR((0,1)),GR((1,1)),u.x),u.y);
}
// \uBC18\uBCF5 \uD69F\uC218\uB97C \uBC88\uC5ED\uAE30\uAC00 \uBBF8\uB9AC \uC54C \uC218 \uC5C6\uAC8C \uB454\uB2E4. \uADF8\uB7EC\uC9C0 \uC54A\uC73C\uBA74 \uBC18\uBCF5\uC744 \uBAA8\uB450 \uD3BC\uCCD0 \uBC88\uC5ED\uC774 \uBA87 \uBC30\uB85C \uAE38\uC5B4\uC9C4\uB2E4
int dyn(int n){ return n+int(step(gl_FragCoord.x,-1.)); }
float fbm(vec2 uv, vec2 per, int oct, float s){  // uv 0..1
  float a=.5,r=0.,n=0.; vec2 p=per;
  for(int i=0,N=dyn(oct);i<N;i++){ r+=a*pn(uv*p,p,s+float(i)*3.1); n+=a; a*=.5; p*=2.; }
  return r/n;
}
float ridged(vec2 uv, vec2 per, int oct, float s){
  float a=.5,r=0.,n=0.; vec2 p=per;
  for(int i=0,N=dyn(oct);i<N;i++){ r+=a*(1.-abs(pn(uv*p,p,s+float(i)*3.1))*2.); n+=a; a*=.5; p*=2.; }
  return r/n;
}
vec3 worley(vec2 uv, vec2 per, float s){         // F1, F2, \uC140 \uB09C\uC218
  vec2 x=uv*per; ivec2 i=ivec2(floor(x)), pr=ivec2(per); vec2 f=fract(x); float a=9.,b=9.,id=0.;
  for(int k=0,K=dyn(9);k<K;k++){ ivec2 o=ivec2(k%3,k/3)-1; vec3 h=h3(wrapi(i+o,pr),s); vec2 d=vec2(o)+.15+.7*h.xy-f; float q=dot(d,d); if(q<a){b=a;a=q;id=h.z;} else if(q<b) b=q; }
  return vec3(sqrt(a),sqrt(b),id);
}
`,Bn=`
#define NT ${ri}
#define NS ${Jr}
#define PI 3.14159265
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform float uT; uniform vec3 uCam;
uniform vec4 uTorch[NT]; uniform int uTorchN; uniform vec3 uTorchCol;
uniform vec4 uShA[NS]; uniform int uShN; uniform sampler2DShadow tTorchSh;
uniform vec3 uSunDir, uSunCol; uniform float uSunIn; uniform mat4 uSunMat; uniform sampler2DShadow tSunSh;
uniform sampler2D tGobo; uniform vec4 uGoboX, uGoboY;
uniform vec3 uAmbUp, uAmbDn, uInAmb; uniform vec4 uBounce; uniform vec3 uBounceCol; uniform vec4 uPortal;
uniform vec4 uFog; uniform vec3 uFogC0, uFogC1; uniform float uDoorZ;
uniform sampler2D tNoise, tStone, tMacro;

struct Surf { vec3 P, N, V, alb, trans; float rough, metal, ao, cav; };
float sat(float x){ return clamp(x,0.,1.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }

float ggx(vec3 N, vec3 V, vec3 L, float NoV, float NoL, float a){
  vec3 H=normalize(V+L); float NoH=sat(dot(N,H)); float a2=a*a; float d=(NoH*a2-NoH)*NoH+1.;
  return a2/(PI*d*d) * .5/mix(2.*NoL*NoV, NoL+NoV, a);
}
vec3 F0of(Surf s){ return mix(vec3(.04), s.alb, s.metal); }
vec3 brdf(Surf s, vec3 L, float NoV, vec3 F0){
  float nl=dot(s.N,L), NoL=sat(nl);
  vec3 H=normalize(s.V+L); float f=pow(1.-sat(dot(s.V,H)),5.);
  vec3 F=F0+(1.-F0)*f*(1.-s.rough);
  vec3 d=s.alb*(1.-s.metal)/PI;
  vec3 r=vec3(0.);
  if(NoL>0.) r=NoL*(d+F*ggx(s.N,s.V,L,NoV,NoL,max(s.rough*s.rough,.006)));
  r+=s.trans*sat(-nl*.8+.2)/PI;
  return r;
}
float torchShadow(int i, vec3 P, vec3 N){
  vec4 A=uShA[i]; vec3 D=P+N*.02-uTorch[i].xyz; float d=length(D); D/=d;
  vec3 az=vec3(A.x,0.,A.y), ax=vec3(A.y,0.,-A.x);
  float c=dot(D,az); if(c<-.62) return 1.;
  vec2 st=vec2(dot(D,ax),D.y)/(1.+c)/2.05;
  float z=d/9.-.004-.006*d/9.;
  const vec2 K=vec2(1./3.,.5); vec2 o=vec2(float(i%3),float(i/3))*K;
  float r=ign(gl_FragCoord.xy)*6.283; vec2 k=vec2(cos(r),sin(r))*.0032*(.6+.6*d/4.);
  float s=0.;
  #define TS(q) s+=texture(tTorchSh,vec3(clamp(st*.5+.5+(q),.004,.996)*K+o,z))
  TS(k); TS(-k); TS(vec2(-k.y,k.x)*.55); TS(vec2(k.y,-k.x)*.55);
  return mix(1.,s*.25,A.z);
}
float sunShadow(vec3 P, vec3 N){
  vec4 q=uSunMat*vec4(P+N*.03,1.); vec3 c=q.xyz;
  if(c.x<.001||c.y<.001||c.x>.999||c.y>.999||c.z>1.) return 1.;
  float r=ign(gl_FragCoord.xy)*6.283; vec2 k=vec2(cos(r),sin(r))*.0011;
  c.z-=.0016;
  return .25*(texture(tSunSh,vec3(c.xy+k,c.z))+texture(tSunSh,vec3(c.xy-k,c.z))+texture(tSunSh,vec3(c.xy+vec2(-k.y,k.x)*.5,c.z))+texture(tSunSh,vec3(c.xy+vec2(k.y,-k.x)*.5,c.z)));
}
float gobo(vec3 P, float lod){ vec2 g=vec2(dot(P,uGoboX.xyz)+uGoboX.w,dot(P,uGoboY.xyz)+uGoboY.w); return textureLod(tGobo,g,lod).r; }

#ifdef RELIEF
uniform sampler2D tRelief; uniform vec2 uRelSize; uniform float uRelDepth;
vec3 gTL; vec3 gBL; vec3 gNL; vec2 gRuv; float gRh;   // \uBD80\uC870 \uD3C9\uBA74\uC758 \uC811\uC120\uCD95(\uC6D4\uB4DC)\uACFC \uD604\uC7AC \uB192\uC774
float reliefShadow(vec3 L){                             // \uB192\uC774\uB9F5\uC744 \uBE5B \uCABD\uC73C\uB85C \uAC78\uC5B4\uAC00\uBA70 \uAC00\uB824\uC9C0\uB294\uC9C0 \uBCF8\uB2E4
  float lz=dot(L,gNL); if(lz<=.02) return lz>-.05?.15:0.;
  vec2 dir=vec2(dot(L,gTL),dot(L,gBL))/uRelSize*uRelDepth/max(lz,.045);
  float s=1.; float j=.5+.5*ign(gl_FragCoord.xy+17.);
  for(int i=1;i<=9;i++){ float k=(float(i)-1.+j)/9.; k*=k; float h=textureLod(tRelief,gRuv+dir*k*(1.-gRh),0.).b; float ray=gRh+k*(1.-gRh); s=min(s,1.-sat((h-ray-.012)*9.)); }
  return s;
}
#endif

vec3 lightAll(Surf s){
  // \uBB3C\uCCB4 \uAC00\uC7A5\uC790\uB9AC\uC5D0\uC11C\uB294 \uBCF4\uAC04\uAC12\uC774 \uBC94\uC704\uB97C \uBC97\uC5B4\uB098 \uBE5B\uC774 \uC74C\uC218\uAC00 \uB420 \uC218 \uC788\uB2E4(\uAC80\uC740 \uC810\uC758 \uC6D0\uC778)
  s.cav=sat(s.cav); s.ao=sat(s.ao); s.alb=max(s.alb,0.); s.trans=max(s.trans,0.); s.rough=clamp(s.rough,.05,1.);
  float NoV=max(dot(s.N,s.V),.02); vec3 F0=F0of(s); vec3 col=vec3(0.); vec3 dif=s.alb*(1.-s.metal);
  // \uD683\uBD88
  float fill=0.; int nsh=0;
  for(int i=0;i<NT;i++){
    if(i>=uTorchN) break;
    vec4 T=uTorch[i]; vec3 D=T.xyz-s.P; float d2=dot(D,D); if(d2>64.) continue;
    float d=sqrt(d2); vec3 L=D/d; float w=sat(1.-d2*d2/4096.); w*=w;
    fill+=T.w*w/(1.2+d2*.55);
    float att=T.w*w/(d2+.15);
    float nl=dot(s.N,L); if(nl<=0. && dot(s.trans,s.trans)==0.) continue;
    float sh=1.;
    if(i<uShN && att*max(nl,.2)>.003) sh=torchShadow(i,s.P,s.N); // \uAC70\uC758 \uB2FF\uC9C0 \uC54A\uB294 \uBD88\uBE5B\uC740 \uADF8\uB9BC\uC790\uB97C \uCC3E\uC9C0 \uC54A\uB294\uB2E4
    #ifdef RELIEF
    if(att>.06 && nsh<3){ sh*=reliefShadow(L); nsh++; }
    #endif
    col+=uTorchCol*att*sh*s.cav*brdf(s,L,NoV,F0);
  }
  col+=uTorchCol*fill*.030*s.ao*(dif+F0*.25)*(.75+.25*s.N.y);
  // \uD0DC\uC591 \uB610\uB294 \uCC9C\uC7A5 \uAD6C\uBA4D\uC758 \uBE5B
  if(uSunCol.r>0. && s.P.z>uSunIn){
    float nl=dot(s.N,uSunDir);
    if(nl>0.||dot(s.trans,s.trans)>0.){ float g=gobo(s.P,2.); if(g>.004) col+=uSunCol*g*sunShadow(s.P,s.N)*s.cav*brdf(s,uSunDir,NoV,F0); }
  }
  // \uBE5B\uAE30\uB465\uC774 \uBC14\uB2E5\uC5D0\uC11C \uD280\uC5B4 \uC624\uB978 \uCC28\uAC00\uC6B4 \uAC04\uC811\uAD11
  if(uBounce.w>0.){ vec3 D=uBounce.xyz-s.P; float d2=dot(D,D); vec3 L=D/sqrt(d2); col+=uBounceCol*uBounce.w/(3.+d2)*(sat(dot(s.N,L)*.6+.4))*s.ao*(dif+F0*.4); }
  // \uC5F4\uB9AC\uB294 \uBB38\uD2C8\uC73C\uB85C \uC0C8\uC5B4 \uB098\uC628 \uBE5B
  if(uPortal.w>0. && s.P.z>uDoorZ){
    vec3 Lp=vec3(.06,2.3,uDoorZ-3.4); vec3 D=Lp-s.P; float d2=dot(D,D); vec3 L=D/sqrt(d2);
    float k=(uDoorZ-s.P.z)/(Lp.z-s.P.z); vec3 X=mix(s.P,Lp,k);
    float m=smoothstep(uPortal.x+.05,uPortal.x-.05-.02,abs(X.x))*smoothstep(2.62,2.4,X.y)*step(.0,X.y+.3);
    col+=uPortal.w*vec3(.62,.80,1.)*m/(6.+d2*.35)*s.cav*brdf(s,L,NoV,F0)*14.;
  }
  // \uD658\uACBD\uAD11
  float in_=s.P.z<-.3?exp((s.P.z+.3)*.34)*(.14+.86*sat(s.N.z*.55+.40)):1.; // \uC785\uAD6C\uB85C \uC2A4\uBA70\uB4E0 \uB0AE\uBE5B
  vec3 amb=mix(uAmbDn,uAmbUp,s.N.y*.5+.5)*in_+uInAmb;
  col+=amb*s.ao*(dif+F0*.35+s.trans*.13);
  return max(col,0.);
}
vec3 fogged(vec3 c, vec3 P){                             // \uBC00\uB9BC\uC758 \uC2B5\uD55C \uC548\uAC1C(\uC785\uAD6C \uBC14\uAE65\uCABD \uAD6C\uAC04\uC5D0\uB9CC)
  if(uFog.x<=0.) return c;
  vec3 r=P-uCam; float d=length(r); vec3 rd=r/d;
  float f=P.z<0.?sat(uCam.z/max(uCam.z-P.z,1e-3)):1.;
  d*=f; float b=uFog.y; float e=b*rd.y*d; float k=uFog.x*exp(-b*(uCam.y-uFog.z))*d*(abs(e)<1e-3?1.:(1.-exp(-e))/e);
  float T=exp(-max(k,0.)); float s=pow(sat(dot(rd,uSunDir)*.5+.5),3.);
  vec3 fc=mix(uFogC0,uFogC1,s)*(.55+.45*smoothstep(-.25,.45,rd.y));
  return c*T+fc*(1.-T);
}
`,$r=`
uniform vec4 uPush;
vec3 wind(vec3 p, float flex, float ph, float t){
  vec3 w=vec3(sin(t*1.1+ph+p.x*.7)+.5*sin(t*2.3+ph*2.1+p.y*1.3), .35*sin(t*1.7+ph*1.7+p.z), cos(t*.9+ph*1.3+p.z*.8)+.5*sin(t*2.9+ph));
  p+=w*flex*.035;
  vec3 d=p-uPush.xyz; d.z*=.55; float q=length(d)+1e-4; float k=smoothstep(uPush.w,0.,q);
  p.xy+=normalize(d.xy+vec2(1e-4,2e-4))*k*k*flex*.55;
  return p;
}
`;var rx=`
uniform sampler2D tH; uniform vec2 px; uniform float k;
void main(){
  vec4 c=texture(tH,v);
  float l=texture(tH,v-vec2(px.x,0.)).r,r=texture(tH,v+vec2(px.x,0.)).r,d=texture(tH,v-vec2(0.,px.y)).r,u=texture(tH,v+vec2(0.,px.y)).r;
  vec3 n=normalize(vec3((l-r)*k,(d-u)*k,1.));
  gl_FragColor=vec4(n.xy*.5+.5,c.r,c.g);
}`;function jr(i,t,e,n,s,r={}){let o=Re(i,t,{type:tn,wrapS:r.wrap||Dn,wrapT:r.wrap||Dn}),l=ts(e,n,{defines:r.defines});qn(()=>l.run(o));let a=oi(i,t,rx,{tH:{value:o.texture},px:{value:new zt(1/i,1/t)},k:{value:s}},{wrap:r.wrap,aniso:r.aniso,type:r.type});return qn(()=>o.dispose()),a}function zd(){ft.tNoise.value=oi(256,256,fn+`void main(){
    gl_FragColor=vec4(fbm(v,vec2(4.),5,1.)*.5+.5, fbm(v,vec2(4.),5,21.)*.5+.5, worley(v,vec2(8.),3.).x, h3(ivec2(gl_FragCoord.xy),9.).x); }`,{},{aniso:1}),ft.tStone.value=jr(1024,1024,fn+`void main(){
    vec2 w=vec2(fbm(v,vec2(3.),4,1.),fbm(v,vec2(3.),4,2.)); vec2 q=v+.045*w;
    float big=fbm(v,vec2(3.),5,3.);
    float grain=fbm(v,vec2(90.),3,5.);
    float mid=fbm(q,vec2(14.),4,8.);
    float strata=fbm(vec2(q.x,q.y+.02*w.x),vec2(2.,22.),4,11.);
    float ledge=smoothstep(.02,.28,abs(fract((q.y*9.+w.y*.9+mid*.16))-.5)); 
    vec2 pq=v+.03*vec2(fbm(v,vec2(11.),3,71.),fbm(v,vec2(11.),3,72.)); vec3 p1=worley(pq,vec2(17.),4.), p2=worley(pq,vec2(47.),6.);
    float pitMask=smoothstep(.10,.55,fbm(v,vec2(4.),4,31.)+.25*mid);
    float pits=(1.-smoothstep(.05,.14+.34*p1.z*p1.z,p1.x+.12*grain))*pitMask*step(.55,p1.z)+.40*(1.-smoothstep(.06,.34,p2.x+.1*grain))*step(.6,p2.z)*smoothstep(-.2,.3,fbm(v,vec2(6.),3,33.));
    vec2 cq=v+.07*w+.016*vec2(mid,fbm(q,vec2(18.),3,77.)); vec3 c=worley(cq,vec2(4.),12.); float ce=c.y-c.x;
    float crackMask=smoothstep(.02,.3,fbm(v,vec2(3.),3,41.)); float crack=(1.-smoothstep(.0,.045,ce))*crackMask;
    vec3 c2=worley(v+.05*w.yx,vec2(9.),14.); crack+=.5*(1.-smoothstep(0.,.05,c2.y-c2.x))*smoothstep(.15,.45,fbm(v,vec2(4.),3,47.));
    float h=.5+.24*big+.16*mid+.065*grain+.13*strata-.05*(1.-ledge)-.30*pits-.42*crack;
    gl_FragColor=vec4(h, sat01(.5+.5*fbm(q,vec2(6.),5,61.)+.25*strata), 0.,1.);
  }`.replace("void main",`float sat01(float x){return clamp(x,0.,1.);}
void main`),{},20),ft.tMacro.value=oi(1024,1024,fn+`void main(){
    vec2 w=vec2(fbm(v,vec2(4.),4,101.),fbm(v,vec2(4.),4,102.));
    float moss=.5+.55*fbm(v+.05*w,vec2(5.),7,103.)+.14*fbm(v,vec2(60.),3,104.);
    float st=fbm(vec2(v.x+.03*w.x,v.y),vec2(13.,2.),3,105.)*.55+fbm(v+.05*w,vec2(4.),5,106.)*.75;
    float hue=.5+.6*fbm(v+.08*w,vec2(3.),6,107.);
    vec3 l=worley(v+.02*w+.004*fbm(v,vec2(50.),2,9.),vec2(13.),108.); float li=step(.62,l.z)*(1.-smoothstep(.16+.2*l.z,.24+.2*l.z,l.x+.10*fbm(v,vec2(40.),3,109.)));
    gl_FragColor=vec4(moss,.5+.6*st,hue,li); }`)}function kd(){let i=oi(1024,1024,fn+`
  void main(){
    float a=0.;
    vec2 w=vec2(fbm(v,vec2(5.),3,1.),fbm(v,vec2(5.),3,2.))*.03;
    float big=fbm(v+w,vec2(3.),3,7.);
    vec3 c=worley(v+w,vec2(20.),3.), d=worley(v-w,vec2(34.),5.);
    float leaf=min(smoothstep(.14,.40,c.x),smoothstep(.10,.36,d.x));
    vec3 h=worley(v+w*1.2,vec2(4.),9.), h2=worley(v+w*1.2+.37,vec2(7.),19.); // \uC232 \uC9C0\uBD95\uC774 \uB6AB\uB9B0 \uD2C8: \uD070 \uAC83 \uBA87 \uAC1C\uC640 \uC791\uC740 \uAC83 \uC5EC\uB7FF
    float open=max(smoothstep(.36,.20,h.x+.10*fbm(v,vec2(12.),3,12.))*step(.38,h.z),.7*smoothstep(.27,.14,h2.x+.10*fbm(v,vec2(16.),3,13.))*step(.55,h2.z));
    a=max(open*mix(.45,1.,leaf),smoothstep(.16,.40,big)*smoothstep(.45,.75,leaf)*.45);
    // \uACF5\uAE30 \uC911\uC5D0 \uBCF4\uC774\uB294 \uBE5B\uC904\uAE30: \uB4DC\uBB38\uB4DC\uBB38 \uB09C \uC881\uC740 \uD2C8\uB9CC \uB0A8\uACA8\uC57C \uD55C \uC904\uAE30\uC529 \uC77D\uD78C\uB2E4
    vec3 s1=worley(v+w*.8+.11,vec2(5.),29.), s2=worley(v+w*.8+.63,vec2(9.),31.);
    float shaft=max(smoothstep(.215,.10,s1.x)*step(.52,s1.z),.85*smoothstep(.20,.09,s2.x)*step(.70,s2.z));
    gl_FragColor=vec4(clamp(max(a,shaft*mix(.5,1.,leaf)),0.,1.),shaft*mix(.65,1.,leaf),0.,1.); }`),t=oi(512,512,fn+`
  float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
  void main(){
    vec2 p=v*2.-1.; float an=atan(p.y,p.x), r=length(p);
    float e=.66+.10*sin(an*3.+1.)+.07*sin(an*5.+2.3)+.05*sin(an*9.+.7)+.05*fbm(v,vec2(6.),4,3.);
    float m=smoothstep(.012,-.012,r-e);
    // \uAD6C\uBA4D \uAC00\uC7A5\uC790\uB9AC\uC5D0 \uB298\uC5B4\uC9C4 \uBFCC\uB9AC\uC640 \uC78E \uADF8\uB9BC\uC790
    for(int i=0,I=dyn(15);i<I;i++){ vec3 h=h3(ivec2(i,3),5.); float a=6.283*(float(i)+h.x)/15.; vec2 s=vec2(cos(a),sin(a))*.86; vec2 t=s*(.10+.62*h.y)+vec2(h.z-.5,h.x-.5)*.34;
      vec2 q=p+.03*vec2(fbm(v,vec2(9.),2,float(i)),fbm(v,vec2(9.),2,40.+float(i)));
      m*=smoothstep(.006,.020,seg(q,s,t)-.010*h.z);
      for(int j=0,J=dyn(5);j<J;j++){ vec3 g=h3(ivec2(i,20+j),6.); vec2 c=mix(s,t,.25+.75*g.x)+(g.yz-.5)*.10; vec2 d=q-c; float b=6.283*g.z; d=mat2(cos(b),-sin(b),sin(b),cos(b))*d; m*=smoothstep(-.004,.006,length(vec2(d.x,d.y*2.6))-.055*(.5+g.y)); } }
    gl_FragColor=vec4(m,m,0.,1.); }`,{},{wrap:$e});return{canopy:i,hole:t}}var Cn=()=>new zt,es=()=>new K,ml=()=>new $t,Qr=`
uniform sampler2D tDepth; uniform vec2 uNF; uniform vec3 uCamP,uF,uRx,uUy;
float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
vec3 ray(vec2 q){ return uF+uRx*(q.x*2.-1.)+uUy*(q.y*2.-1.); }
`,Rn={tDepth:{value:null},uNF:{value:Cn()},uCamP:{value:es()},uF:{value:es()},uRx:{value:es()},uUy:{value:es()},uPx:{value:Cn()}},ox=Qr+`
uniform vec2 uPx; uniform float uAoR;
void main(){
  float z=lin(texture(tDepth,v).r); if(z>30.){ gl_FragColor=vec4(1.,z,0.,1.); return; }
  vec3 P=ray(v)*z; vec2 e=uPx*1.0;
  vec3 a=ray(v+vec2(e.x,0.))*lin(texture(tDepth,v+vec2(e.x,0.)).r)-P, b=P-ray(v-vec2(e.x,0.))*lin(texture(tDepth,v-vec2(e.x,0.)).r);
  vec3 c=ray(v+vec2(0.,e.y))*lin(texture(tDepth,v+vec2(0.,e.y)).r)-P, d=P-ray(v-vec2(0.,e.y))*lin(texture(tDepth,v-vec2(0.,e.y)).r);
  vec3 dx=abs(dot(a,uF))<abs(dot(b,uF))?a:b, dy=abs(dot(c,uF))<abs(dot(d,uF))?c:d; vec3 N=normalize(cross(dx,dy));
  float rad=uAoR, s=0., rot=ign(gl_FragCoord.xy)*6.2832; vec2 sc=rad/z/vec2(length(uRx),length(uUy))*.5; sc=min(sc,vec2(.16));
  for(int i=0;i<NAO;i++){ float k=(float(i)+.5)/float(NAO), t=rot+float(i)*2.39996; vec2 q=v+vec2(cos(t),sin(t))*k*sc; float zz=lin(textureLod(tDepth,q,0.).r); vec3 D=ray(q)*zz-P; float dd=dot(D,D); s+=max(0.,dot(D,N)-.012*z*.35-.006)/(dd+.004)*max(0.,1.-dd/(rad*rad)); }
  gl_FragColor=vec4(pow(clamp(1.-s*2.1*rad/float(NAO),0.,1.),1.25),z,0.,1.);
}`,gl=Qr+`
uniform vec4 uTorch[${ri}]; uniform int uTorchN; uniform vec3 uTorchCol; uniform vec3 uSunDir,uSunCol; uniform sampler2D tGobo,tNoise; uniform vec4 uGoboX,uGoboY,uVol; uniform vec4 uBeam; uniform vec3 uBeamO; uniform vec4 uPortal; uniform float uDoorZ,uT; uniform mat4 uSunMat; uniform highp sampler2DShadow tSunSh;
float gb(vec3 P,float l){ return textureLod(tGobo,vec2(dot(P,uGoboX.xyz)+uGoboX.w,dot(P,uGoboY.xyz)+uGoboY.w),l).g; }
float sh(vec3 P){ vec3 c=(uSunMat*vec4(P,1.)).xyz; if(c.x<.0||c.y<.0||c.x>1.||c.y>1.||c.z>1.) return 1.; return texture(tSunSh,vec3(c.xy,c.z-.002)); }
void main(){
  float z=lin(texture(tDepth,v).r); vec3 rr=ray(v); float l=length(rr); vec3 rd=rr/l; float D=min(z*l,40.); float j=ign(gl_FragCoord.xy); vec3 ro=uCamP; vec3 c=vec3(0.);
  // \uD683\uBD88 \uC8FC\uC704\uC758 \uD6C4\uAD11: 1/d^2 \uB97C \uC2DC\uC120 \uBC29\uD5A5\uC73C\uB85C \uC801\uBD84\uD55C \uB2EB\uD78C \uC2DD
  if(uVol.x>0.){ float s=0.; for(int i=0;i<${ri};i++){ if(i>=uTorchN) break; vec3 o=uTorch[i].xyz-ro; float b=dot(o,rd), h=sqrt(max(dot(o,o)-b*b,.0012)); s+=uTorch[i].w*(atan((D-b)/h)+atan(b/h))/h; } c+=uTorchCol*s*uVol.x; }
  // \uBC00\uB9BC: \uC78E \uC0AC\uC774\uB85C \uC0C8\uB294 \uBE5B
  #ifdef JUNGLE
  if(uVol.y>0.){ float T=min(D,10.5), s=0., mist=0., st=T/float(NV); for(int i=0;i<NV;i++){ float t=(float(i)+j)*st; vec3 P=ro+rd*t; if(P.z<-.35&&P.y<4.) break; float n=.55+.9*textureLod(tNoise,P.xz*.06+vec2(P.y*.05-uT*.012,uT*.008),0.).r; float e=exp(-t*.10); s+=gb(P,2.)*sh(P)*n*e*exp(-max(P.y,0.)*.05); float q=textureLod(tNoise,P.xz*.11+vec2(uT*.016,P.y*.10-uT*.010),0.).g; mist+=smoothstep(.34,.70,q)*exp(-max(P.y+.45,0.)*1.9)*e; }
    float m=dot(rd,uSunDir); c+=uSunCol*vec3(.93,1.,.82)*s*st*uVol.y*(.55+1.6*pow(max(m*.5+.5,0.),4.))+vec3(.62,.80,.60)*mist*st*uVol.z; }
  #endif
  // \uCC9C\uC7A5 \uAD6C\uBA4D\uC758 \uBE5B\uAE30\uB465: \uAE30\uB465 \uC548\uCABD \uAD6C\uAC04\uB9CC \uB098\uB204\uC5B4 \uB354\uD55C\uB2E4
  #ifdef BEAM
  if(uBeam.w>0.){ vec3 A=uSunDir; vec3 o=ro-uBeamO; vec3 dp=rd-A*dot(rd,A), op=o-A*dot(o,A); float a=dot(dp,dp), b=dot(op,dp), q=dot(op,op)-uBeam.x*uBeam.x, h=b*b-a*q;
    if(h>0.){ h=sqrt(h); float t0=max((-b-h)/a,0.), t1=min((-b+h)/a,D); if(t1>t0){ float s=0., st=(t1-t0)/float(NB); for(int i=0;i<NB;i++){ vec3 P=ro+rd*(t0+(float(i)+j)*st); float y=dot(P-uBeamO,A); if(y>uBeam.y) continue; vec2 nq=vec2(P.x+P.z*.6,P.y*.55+uT*.05); float n=.42+1.15*textureLod(tNoise,nq*.16,0.).r*textureLod(tNoise,nq*.43+.3-uT*.011,0.).g*2.; float lod=mix(3.6,1.2,clamp(y/uBeam.y,0.,1.)); s+=gb(P,lod)*sh(P)*n*(.75+.25*smoothstep(uBeam.y,0.,y)); }
      c+=uSunCol*s*st*uBeam.w; } } }
  #endif
  // \uC5F4\uB9AC\uB294 \uBB38\uD2C8\uC758 \uBE5B
  #ifdef PORTAL
  if(uPortal.w>0.){ float t0=max(0.,(uDoorZ+9.-ro.z)/min(rd.z,-1e-3)), t1=D; if(rd.z<0.&&t1>t0){ float s=0., st=(t1-t0)/12.; vec3 Lp=vec3(.06,2.3,uDoorZ-3.4); for(int i=0;i<12;i++){ vec3 P=ro+rd*(t0+(float(i)+j)*st); if(P.z<uDoorZ) break; float k=(uDoorZ-P.z)/(Lp.z-P.z); vec3 X=mix(P,Lp,k); vec3 q=Lp-P; s+=smoothstep(uPortal.x*1.25+.05,uPortal.x*.55-.03,abs(X.x))*smoothstep(2.62,2.4,X.y)/(5.+dot(q,q)*.5)*(.5+textureLod(tNoise,P.xy*.3+uT*.03,0.).r); } c+=vec3(.62,.80,1.)*s*st*uPortal.w*.62; } }
  #endif
  gl_FragColor=vec4(c,z);
}`,ax=`uniform sampler2D tS; uniform vec2 uPx;
void main(){ vec4 c=textureLod(tS,v,0.); vec3 s=c.rgb*1.4; float w=1.4; for(int i=0;i<16;i++){ float r=.9+float(i/8)*1.5, a=float(i)*.7854+float(i/8)*.3927; vec4 q=textureLod(tS,v+vec2(cos(a),sin(a))*r*uPx,0.); float k=exp(-abs(q.a-c.a)/(c.a*.05+.03)*1.5)*(i<8?1.:.7); s+=q.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }`,lx=Qr+`
uniform sampler2D tCol,tAo,tVol; uniform vec2 uHp; uniform float uAoK;
void main(){
  float z=lin(texture(tDepth,v).r); vec3 c=texture(tCol,v).rgb; float w=1e-5,a=0.; vec3 s=vec3(0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 q=v+vec2(x,y)*uHp; vec4 V=textureLod(tVol,q,0.); float k=exp(-abs(V.a-z)/(z*.06+.03)*2.)+1e-4; s+=V.rgb*k; 
    #ifdef HAS_AO
    vec2 A=textureLod(tAo,q,0.).rg; a+=A.r*k;
    #endif
    w+=k; }
  #ifdef HAS_AO
  c*=mix(1.,a/w,uAoK*exp(-z*.06));
  #endif
  gl_FragColor=vec4(c+s/w,1.);
}`,Gd=`uniform vec4 uDof; // x \uCD08\uC810\uAC70\uB9AC y \uBC30\uC728(px) z \uC0C1\uD55C(px)
float coc(float z){ return clamp(uDof.y*(1.-uDof.x/max(z,.02)),-uDof.z,uDof.z); }`,cx=Qr+Gd+`
uniform sampler2D tCol; uniform vec2 uPx;
void main(){ vec3 s=vec3(0.); float w=0.,nearC=0.,farC=1e9; for(int i=0;i<4;i++){ vec2 q=v+(vec2(i&1,i>>1)-.5)*uPx; vec3 c=min(texture(tCol,q).rgb,vec3(60.)); float k=coc(lin(texture(tDepth,q).r)); float g=1./(1.+dot(c,vec3(.3))*.25); s+=c*g; w+=g; nearC=min(nearC,k); farC=min(farC,k); }
  gl_FragColor=vec4(s/w,(nearC<0.?nearC:farC)*.5); }`,Hd="uniform sampler2D tS; uniform vec2 uPx; void main(){ float m=0.; for(int y=0;y<4;y++) for(int x=0;x<4;x++) m=max(m,SRC(textureLod(tS,v+(vec2(x,y)-1.5)*uPx,0.))); gl_FragColor=vec4(m); }",hx="uniform sampler2D tS; uniform vec2 uPx; void main(){ float m=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++) m=max(m,textureLod(tS,v+vec2(x,y)*uPx,0.).r); gl_FragColor=vec4(m); }",ux=`
uniform sampler2D tS,tT; uniform vec2 uPx; layout(location=0) out highp vec4 pc_fragColor; layout(location=1) out highp vec4 oNear;
void main(){
  vec4 c=textureLod(tS,v,0.); float nr=texture(tT,v).r; float Rr=max(max(c.a,0.),nr);
  vec3 f=c.rgb*.001,n=vec3(0.),g=vec3(0.); float fw=.001,na=0.,gw=0.;
  if(Rr>.6){ float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; float ar=Rr*Rr/float(ND);
    for(int i=0;i<ND;i++){ float r=Rr*sqrt((float(i)+.5)/float(ND)), t=rot+float(i)*2.39996; vec4 s=textureLod(tS,v+vec2(cos(t),sin(t))*r*uPx,0.);
      if(s.a>0.){ float w=clamp(min(s.a,max(c.a,0.)+1.5)-r+1.,0.,1.); f+=s.rgb*w; fw+=w; }
      else { float k=-s.a; float w=clamp(k-r+1.,0.,1.)*ar/max(k*k,1.); n+=s.rgb*w; na+=w; }
      if(s.a>-.6){ float w=1./(1.+r*r*.03); g+=s.rgb*w; gw+=w; } }
    if(c.a<-.6&&gw>0.){ f=g; fw=gw; } } // \uD750\uB9B0 \uC55E\uCABD \uBB3C\uCCB4\uAC00 \uAC00\uB9B0 \uC790\uB9AC\uB294 \uB458\uB808\uC758 \uBC30\uACBD\uC73C\uB85C \uBA54\uC6B4\uB2E4(\uAC00\uB294 \uBB3C\uCCB4\uC758 \uB610\uB837\uD55C \uC2EC\uC774 \uB0A8\uC9C0 \uC54A\uAC8C)
  else { f=c.rgb; fw=1.; }
  float A=clamp(na,0.,1.); pc_fragColor=vec4(f/fw,1.); oNear=vec4(na>1e-4?n/na*A:vec3(0.),A);
}`,dx=`
uniform sampler2D tF,tN; uniform vec2 uPx; layout(location=0) out highp vec4 pc_fragColor; layout(location=1) out highp vec4 oNear;
void main(){ vec4 f=vec4(0.),n=vec4(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 q=v+vec2(x,y)*uPx*1.35; float w=(2.-abs(float(x)))*(2.-abs(float(y))); f+=textureLod(tF,q,0.)*w; n+=textureLod(tN,q,0.)*w; } pc_fragColor=f/16.; oNear=n/16.; }`,fx=Qr+Gd+`
uniform sampler2D tCol,tF,tN; uniform vec2 uPx;
float at(vec2 o){ return abs(coc(lin(texture(tDepth,v+o*uPx).r))); }
void main(){ vec3 c=texture(tCol,v).rgb; float k=coc(lin(texture(tDepth,v).r)); vec3 f=texture(tF,v).rgb;
  // \uB610\uB837\uD55C \uBB3C\uCCB4\uC640 \uB9DE\uB2FF\uC740 \uBC30\uACBD \uD53D\uC140\uC740 \uD750\uB9B0 \uADF8\uB9BC\uC73C\uB85C \uBC14\uAFB8\uC9C0 \uC54A\uB294\uB2E4: \uBB3C\uCCB4 \uAC00\uC7A5\uC790\uB9AC\uB97C \uBD80\uB4DC\uB7FD\uAC8C \uB2E4\uB4EC\uC740 \uC0C9\uC774 \uADF8 \uD53D\uC140\uC5D0 \uB4E4\uC5B4 \uC788\uB2E4
  if(k>.5) k=min(k,min(min(at(vec2(1,0)),at(vec2(-1,0))),min(at(vec2(0,1)),at(vec2(0,-1)))));
  c=mix(c,f,smoothstep(.55,2.2,abs(k))); vec4 n=texture(tN,v); float a=smoothstep(0.,.85,n.a); c=mix(c,n.rgb/max(n.a,1e-3),a); gl_FragColor=vec4(c,1.); }`,px=`uniform sampler2D tS; uniform vec2 uPx; uniform float uK;
vec3 S(vec2 o){ return min(textureLod(tS,v+o*uPx,0.).rgb,vec3(80.)); } float lw(vec3 c){ return 1./(1.+dot(c,vec3(.2126,.7152,.0722))*uK); }
void main(){ vec3 a=S(vec2(-1,-1)),b=S(vec2(1,-1)),c=S(vec2(-1,1)),d=S(vec2(1,1)),e=S(vec2(0)); vec3 f=S(vec2(-2,0)),g=S(vec2(2,0)),h=S(vec2(0,-2)),i=S(vec2(0,2)); float wa=lw(a),wb=lw(b),wc=lw(c),wd=lw(d),we=lw(e);
  vec3 r=(a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd)*.5+(e*we+(f+g+h+i)*.5*we)/(3.*we)*.5; gl_FragColor=vec4(r,1.); }`,mx="uniform sampler2D tS; uniform vec2 uPx; uniform float uK; void main(){ vec3 r=textureLod(tS,v,0.).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)*2.-1.; r+=textureLod(tS,v+o*uPx,0.).rgb; } r+=(textureLod(tS,v+vec2(uPx.x,0.)*1.4,0.).rgb+textureLod(tS,v-vec2(uPx.x,0.)*1.4,0.).rgb+textureLod(tS,v+vec2(0.,uPx.y)*1.4,0.).rgb+textureLod(tS,v-vec2(0.,uPx.y)*1.4,0.).rgb)*2.; gl_FragColor=vec4(r/16.*uK,1.); }",gx=`
uniform sampler2D tCol,tBloom; uniform vec2 uPx,uOut; uniform vec4 uGrade; uniform vec3 uTintS,uTintH; uniform float uWhite,uFlash,uT,uBloomK,uSharp; uniform vec2 uGlint;
vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 tap(vec2 q){ return textureLod(tCol,q,0.).rgb; }
vec3 tc(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 itc(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),1e-3); }
void main(){
  vec2 q=v-.5; float r2=dot(q*vec2(1.,.72),q*vec2(1.,.72));
  // \uD655\uB300 + \uC120\uBA85\uD654(\uB0B4\uBD80 \uD574\uC0C1\uB3C4\uAC00 \uB0AE\uC744 \uB54C\uB3C4 \uB610\uB837\uD558\uAC8C)
  vec3 c=tc(tap(v)); vec3 a=tc(tap(v+vec2(uPx.x,0.))),b=tc(tap(v-vec2(uPx.x,0.))),d=tc(tap(v+vec2(0.,uPx.y))),e=tc(tap(v-vec2(0.,uPx.y)));
  vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c*4.-a-b-d-e)*uSharp,mn,mx); c=itc(c);
  // \uAC00\uC7A5\uC790\uB9AC\uC758 \uC605\uC740 \uC0C9\uC218\uCC28
  c.r=mix(c.r,tap(v-q*r2*.006).r,.8); c.b=mix(c.b,tap(v+q*r2*.006).b,.8);
  vec3 bl=texture(tBloom,v).rgb; c=c*(1.-uBloomK*.35)+bl*uBloomK*(1.+uFlash*2.);
  { vec2 g=(v-uGlint)*vec2(1.78,1.); float gl=1./(1.+dot(g,g)*9.); c*=uGrade.x*exp2(uFlash*(5.2+2.6*gl)); c+=vec3(1.,.90,.62)*uFlash*uFlash*gl*3.2+uFlash*uFlash*uFlash*vec3(1.,.97,.86)*1.6; }
  c*=1.-smoothstep(.10,.62,r2)*.62*(1.-uFlash);
  c=aces(c*1.05);
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l)*vec3(1.12,1.,.80),c,uGrade.y*mix(.70,1.,smoothstep(.0,.05,l))); c=max(c+(c-.5)*(uGrade.z-1.)+uGrade.w,c*.42); // \uC5B4\uB450\uC6B4 \uACF3\uC740 \uC0C9\uC744 \uC870\uAE08 \uBE7C\uC11C \uBD89\uAC8C \uC3E0\uB9AC\uC9C0 \uC54A\uAC8C \uD55C\uB2E4
 
  c*=mix(uTintS,uTintH,smoothstep(.0,.6,l)); c=clamp(c,0.,1.);
  c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
  vec2 g=gl_FragCoord.xy; float n=h1(g+fract(uT*7.13)*311.)+h1(g+fract(uT*5.7)*173.+71.)-1.; c+=n*(.018*(1.-.6*l)+.002)*(1.-uWhite);
  c=mix(c,vec3(1.,.992,.965),uWhite);
  gl_FragColor=vec4(c+(h1(g+3.)-.5)/255.,1.);
}`,vl=class{constructor(){let t={value:null},e=this;this.ao=new Be(ox,{...Rn,uAoR:{value:.55}},{defines:{NAO:9}});let n={...Rn,uTorch:ft.uTorch,uTorchN:ft.uTorchN,uTorchCol:ft.uTorchCol,uSunDir:ft.uSunDir,uSunCol:{value:es()},tGobo:ft.tGobo,tNoise:ft.tNoise,uGoboX:ft.uGoboX,uGoboY:ft.uGoboY,uVol:{value:ml()},uBeam:{value:ml()},uBeamO:{value:es()},uPortal:ft.uPortal,uDoorZ:ft.uDoorZ,uT:ft.uT,uSunMat:ft.uSunMat,tSunSh:ft.tSunSh};this.volU=n,this.vol={jungle:new Be(gl,n,{defines:{NV:34,NB:14,JUNGLE:1}}),inside:new Be(gl,n,{defines:{NV:26,NB:14}}),portal:new Be(gl,n,{defines:{NV:26,NB:14,PORTAL:1,BEAM:1}}),beam:new Be(gl,n,{defines:{NV:26,NB:16,BEAM:1}})},this.comp=new Be(lx,{...Rn,tCol:{value:null},tAo:{value:null},tVol:{value:null},uHp:{value:Cn()},uAoK:{value:.85}},{defines:{HAS_AO:1}}),this.vblur=new Be(ax,{tS:{value:null},uPx:{value:Cn()}});let s={value:ml()};this.uDof=s,this.dPre=new Be(cx,{...Rn,uDof:s,tCol:{value:null}}),this.dT1=new Be(Hd,{tS:{value:null},uPx:{value:Cn()}},{defines:{"SRC(c)":"max(-(c).a,0.)"}}),this.dT2=new Be(Hd,{tS:{value:null},uPx:{value:Cn()}},{defines:{"SRC(c)":"(c).r"}}),this.dDil=new Be(hx,{tS:{value:null},uPx:{value:Cn()}}),this.dGather=new Be(ux,{tS:{value:null},tT:{value:null},uPx:{value:Cn()}},{defines:{ND:56}}),this.dFill=new Be(dx,{tF:{value:null},tN:{value:null},uPx:{value:Cn()}});for(let r of[this.dGather,this.dFill])r.mat.glslVersion=Xr;this.dOut=new Be(fx,{...Rn,uDof:s,tCol:{value:null},tF:{value:null},tN:{value:null}}),this.down=new Be(px,{tS:{value:null},uPx:{value:Cn()},uK:{value:1}}),this.up=new Be(mx,{tS:{value:null},uPx:{value:Cn()},uK:{value:1}},{blending:ii,blend:{blendSrc:On,blendDst:On,blendEquation:Ni}}),this.final=new Be(gx,{tCol:{value:null},tBloom:{value:null},uPx:{value:Cn()},uOut:{value:Cn()},uGrade:{value:ml()},uTintS:{value:es()},uTintH:{value:es()},uWhite:{value:0},uFlash:{value:0},uGlint:{value:Cn()},uT:ft.uT,uBloomK:{value:.1},uSharp:{value:.12}}),this.t=null,this.w=0,this.h=0}size(t,e,n){let s=t+"x"+e+"x"+n.msaa;return this.w=t,this.h=e,this.q=n,this.sets=this.sets||new Map,this.sets.has(s)||this.sets.set(s,this.make(t,e,n)),this.t=this.sets.get(s),s}keep(t){for(let[e,n]of this.sets)if(!t.includes(e)){this.sets.delete(e);for(let s in n)[].concat(n[s]).forEach(r=>{r.depthTexture&&r.depthTexture.dispose(),r.dispose()})}}passes(){return[this.ao,this.vblur,this.comp,this.dPre,this.dT1,this.dT2,this.dDil,this.dGather,this.dFill,this.dOut,this.down,this.up,this.final,...Object.values(this.vol)]}make(t,e,n){let s=Math.ceil(t/2),r=Math.ceil(e/2),o={},l=new Xe(t,e,Oe);l.minFilter=l.magFilter=he,o.main=Re(t,e,{depthBuffer:!0,samples:n.msaa,depthTexture:l}),o.a=Re(t,e),o.b=Re(t,e),o.ao=Re(s,r,{minFilter:he,magFilter:he}),o.vol=Re(s,r,{minFilter:he,magFilter:he}),o.vol2=Re(s,r,{minFilter:he,magFilter:he}),o.pre=Re(s,r),o.g=Re(s,r,{count:2}),o.f=Re(s,r,{count:2});let a=[Math.ceil(s/4),Math.ceil(r/4)],c=[Math.ceil(a[0]/4),Math.ceil(a[1]/4)];o.t1=Re(...a,{minFilter:he,magFilter:he}),o.t2=Re(...c),o.t3=Re(...c),o.bloom=[];let u=s,h=r;for(let d=0;d<6;d++)o.bloom.push(Re(u,h)),u=Math.max(2,u>>1),h=Math.max(2,h>>1);return o}render(t,e,n,s){let{t:r,w:o,h:l,q:a}=this,c=pe.gl;c.setRenderTarget(r.main),c.setClearColor(s.clear,1),c.clear(!0,!0,!1),c.render(t,e);let u=e.matrixWorld.elements,h=Math.tan(e.fov*Math.PI/360),d=h*e.aspect;Rn.tDepth.value=r.main.depthTexture,Rn.uNF.value.set(e.near,e.far),Rn.uCamP.value.setFromMatrixPosition(e.matrixWorld),Rn.uF.value.set(-u[8],-u[9],-u[10]),Rn.uRx.value.set(u[0],u[1],u[2]).multiplyScalar(d),Rn.uUy.value.set(u[4],u[5],u[6]).multiplyScalar(h),Rn.uPx.value.set(1/o,1/l),a.ao&&(this.ao.run(r.ao),this.comp.u.tAo.value=r.ao.texture),this.vol[s.vol].run(r.vol),this.comp.u.tCol.value=r.main.texture,this.vblur.u.tS.value=r.vol.texture,this.vblur.u.uPx.value.set(1/r.vol.width,1/r.vol.height),this.vblur.run(r.vol2),this.comp.u.tVol.value=r.vol2.texture,this.comp.u.uHp.value.set(1/r.vol.width,1/r.vol.height),this.comp.run(r.a),s.fx&&s.fx(r.a,Rn);let g=r.a,m=n.mm/1e3,y=n.focus.dist,f=m*m/(n.focus.N*Math.max(.05,y-m))/.036*o*.5;this.uDof.value.set(y,f*(s.dofK||1),Math.min(.03*o,62),0);let p=[1/r.pre.width,1/r.pre.height];a.dof&&(this.dPre.u.tCol.value=g.texture,this.dPre.run(r.pre),this.dT1.u.tS.value=r.pre.texture,this.dT1.u.uPx.value.set(...p),this.dT1.run(r.t1),this.dT2.u.tS.value=r.t1.texture,this.dT2.u.uPx.value.set(1/r.t1.width,1/r.t1.height),this.dT2.run(r.t2),this.dDil.u.tS.value=r.t2.texture,this.dDil.u.uPx.value.set(1/r.t2.width,1/r.t2.height),this.dDil.run(r.t3),this.dGather.u.tS.value=r.pre.texture,this.dGather.u.tT.value=r.t3.texture,this.dGather.u.uPx.value.set(...p),this.dGather.run(r.g),this.dFill.u.tF.value=r.g.textures[0],this.dFill.u.tN.value=r.g.textures[1],this.dFill.u.uPx.value.set(...p),this.dFill.run(r.f),this.dOut.u.tCol.value=g.texture,this.dOut.u.tF.value=r.f.textures[0],this.dOut.u.tN.value=r.f.textures[1],this.dOut.run(r.b),g=r.b),s.dust&&s.dust(g,Rn,this.uDof);let x=r.bloom,M=g.texture,_=o,w=l;for(let v=0;v<x.length;v++)this.down.u.tS.value=M,this.down.u.uPx.value.set(1/_,1/w),this.down.u.uK.value=v?0:1,this.down.run(x[v]),M=x[v].texture,_=x[v].width,w=x[v].height;for(let v=x.length-1;v>0;v--)this.up.u.tS.value=x[v].texture,this.up.u.uPx.value.set(1/x[v].width,1/x[v].height),this.up.u.uK.value=.92,this.up.run(x[v-1]);let S=this.final.u;S.tCol.value=g.texture,S.tBloom.value=x[0].texture,S.uPx.value.set(1/o,1/l),S.uWhite.value=n.white,S.uFlash.value=n.flash,this.final.run(s.out||null)}};var Vd=new Uint8Array(512);{let i=jt(7),t=Array.from({length:256},(e,n)=>n);for(let e=255;e>0;e--){let n=Math.floor(i()*(e+1));[t[e],t[n]]=[t[n],t[e]]}for(let e=0;e<512;e++)Vd[e]=t[e&255]}var vx=(i,t,e,n)=>{let s=i&8?e:t,r=(i&12)===0?e:(i&13)===12?t:n;return(i&1?-s:s)+(i&2?-r:r)},mh=i=>i*i*i*(i*(i*6-15)+10);function xl(i,t,e){let n=Math.floor(i),s=Math.floor(t),r=Math.floor(e);i-=n,t-=s,e-=r;let o=mh(i),l=mh(t),a=mh(e),c=Vd,u=n&255,h=s&255,d=r&255,g=c[u]+h,m=c[g&255|0]+d,y=c[g+1&255]+d,f=c[u+1&255]+h,p=c[f&255]+d,x=c[f+1&255]+d,M=(w,S,v,T)=>vx(c[w&255]&15,S,v,T),_=(w,S,v)=>w+(S-w)*v;return _(_(_(M(m,i,t,e),M(p,i-1,t,e),o),_(M(y,i,t-1,e),M(x,i-1,t-1,e),o),l),_(_(M(m+1,i,t,e-1),M(p+1,i-1,t,e-1),o),_(M(y+1,i,t-1,e-1),M(x+1,i-1,t-1,e-1),o),l),a)}var me=(i,t,e,n=3)=>{let s=.5,r=0;for(let o=0;o<n;o++)r+=s*xl(i,t,e),i=i*2.03+17.1,t=t*2.03+3.7,e=e*2.03+9.2,s*=.5;return r},Ft=class{constructor(){this.cap=4096,this.n=0,this.p=new Float32Array(this.cap*3),this.nn=new Float32Array(this.cap*3),this.uv=new Float32Array(this.cap*2),this.a=new Float32Array(this.cap*4),this.idx=[]}grow(t){for(;this.n+t>this.cap;){this.cap*=2;for(let[e,n]of[["p",3],["nn",3],["uv",2],["a",4]]){let s=new Float32Array(this.cap*n);s.set(this[e]),this[e]=s}}}v(t,e,n,s,r,o,l,a,c){let u=this.n;u+1>this.cap&&this.grow(1),this.p[u*3]=t,this.p[u*3+1]=e,this.p[u*3+2]=n,this.uv[u*2]=s,this.uv[u*2+1]=r;let h=u*4;return this.a[h]=o,this.a[h+1]=l,this.a[h+2]=a,this.a[h+3]=c,this.n++,u}normals(t,e,n){let{p:s,nn:r,idx:o}=this;for(let l=e*3;l<this.n*3;l++)r[l]=0;for(let l=t;l<o.length;l+=3){let a=o[l]*3,c=o[l+1]*3,u=o[l+2]*3,h=s[c]-s[a],d=s[c+1]-s[a+1],g=s[c+2]-s[a+2],m=s[u]-s[a],y=s[u+1]-s[a+1],f=s[u+2]-s[a+2],p=d*f-g*y,x=g*m-h*f,M=h*y-d*m;for(let _ of[a,c,u])r[_]+=p,r[_+1]+=x,r[_+2]+=M}if(n)for(let l of n.values()){if(l.length<2)continue;let a=0,c=0,u=0;for(let h of l)a+=r[h*3],c+=r[h*3+1],u+=r[h*3+2];for(let h of l)r[h*3]=a,r[h*3+1]=c,r[h*3+2]=u}for(let l=e;l<this.n;l++){let a=l*3,c=Math.hypot(r[a],r[a+1],r[a+2])||1;r[a]/=c,r[a+1]/=c,r[a+2]/=c}}build(){let t=new wn;return t.setAttribute("position",new Ae(this.p.slice(0,this.n*3),3)),t.setAttribute("normal",new Ae(this.nn.slice(0,this.n*3),3)),t.setAttribute("uv",new Ae(this.uv.slice(0,this.n*2),2)),t.setAttribute("aux",new Ae(this.a.slice(0,this.n*4),4)),t.setIndex(this.n>65535?new Ae(new Uint32Array(this.idx),1):new Ae(new Uint16Array(this.idx),1)),t.computeBoundingSphere(),t}block(t,e,n={}){let s=n.rnd||jt((n.seed||1)+this.n*.37),r=n.res||.12,o=Math.min(n.r??.03,Math.min(...e)*.45),l=n.bump??.012,a=n.chip??.05,c=[e[0]/2,e[1]/2,e[2]/2],u=n.skip||"",h=s()*400,d=s()*7,g=s()*7,m=s(),y=this.idx.length,f=this.n,p=new Map,x=[],M=s()<(n.breakage??.3)?1+(s()<.3):0;for(let F=0;F<M;F++){let G=[s.sign()*s.r(.5,1),s.sign()*s.r(.5,1),s.sign()*s.r(.3,1)],q=Math.hypot(...G);G.forEach((N,I)=>G[I]/=q),x.push([G,Math.abs(G[0])*c[0]+Math.abs(G[1])*c[1]+Math.abs(G[2])*c[2]-s.r(.03,.1)*Math.min(2,n.breakSize||1)])}let _=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]],w="ZzXxYy",S=F=>{let G=Math.max(1,Math.round((2*F-2*o)/r)),q=[-F,-F+o*.35];for(let N=0;N<=G;N++)q.push(-F+o+(2*F-2*o)*N/G);return q.push(F-o*.35,F),q},v=[0,0,0],T=[0,0,0],z=[0,0,0];for(let F=0;F<6;F++){if(u.includes(w[F]))continue;let[G,q,N,I]=_[F],k=S(c[G]),X=S(c[q]),V=k.length,b=X.length,R=this.n;this.grow(V*b);for(let P=0;P<b;P++)for(let U=0;U<V;U++){v[G]=k[U],v[q]=X[P],v[N]=I*c[N];let O=(Math.round((v[0]+c[0])*2e3)*20011+Math.round((v[1]+c[1])*2e3))*20011+Math.round((v[2]+c[2])*2e3),D=U===0||P===0||U===V-1||P===b-1,H=0;for(let Ut=0;Ut<3;Ut++){let se=Math.min(c[Ut]-o,Math.max(-(c[Ut]-o),v[Ut]));T[Ut]=v[Ut]-se,z[Ut]=se,H+=T[Ut]*T[Ut]}H=Math.sqrt(H)||1,T[0]/=H,T[1]/=H,T[2]/=H;let J=1-Math.max(Math.abs(T[0]),Math.abs(T[1]),Math.abs(T[2])),Q=z[0]+T[0]*o,Z=z[1]+T[1]*o,et=z[2]+T[2]*o,at=me(Q*3.1+h,Z*3.1,et*3.1,3),ot=me(Q*11+h,Z*11+5,et*11,2),Et=l*(at*1.6+ot*.5)-J*a*(.25+Math.max(0,ot*1.9+at*1.2)),Rt=Q+T[0]*Et,St=Z+T[1]*Et,Zt=et+T[2]*Et,Xt=0;for(let[Ut,se]of x){let ve=Rt*Ut[0]+St*Ut[1]+Zt*Ut[2]-se+ot*.03;ve>0&&(Rt-=Ut[0]*ve,St-=Ut[1]*ve,Zt-=Ut[2]*ve,Xt=1)}let de=1;if(n.front!==void 0){let Ut=Math.abs(n.front)-1,se=Math.sign(n.front),ve=c[Ut]-se*[Rt,St,Zt][Ut];de=Math.exp(-Math.max(0,ve-o*.35)*(n.aoK??30))*.96+.04}if(n.ground!==void 0&&(de*=.35+.65*Math.min(1,Math.max(0,(St+c[1])/n.ground))),n.rot){let Ut=n.rot.elements,se=Rt,ve=St,Ke=Zt;Rt=Ut[0]*se+Ut[4]*ve+Ut[8]*Ke,St=Ut[1]*se+Ut[5]*ve+Ut[9]*Ke,Zt=Ut[2]*se+Ut[6]*ve+Ut[10]*Ke}if(Rt+=t[0],St+=t[1],Zt+=t[2],n.map){let Ut=n.map(Rt,St,Zt);Rt=Ut[0],St=Ut[1],Zt=Ut[2]}let le=this.v(Rt,St,Zt,(N===0?X[P]:k[U])+d,(N===0?k[U]:X[P])+g,de,m,n.moss||0,Xt);if(D){let Ut=p.get(O);Ut?Ut.push(le):p.set(O,[le])}}let C=I>0!=!!n.mirror;for(let P=0;P<b-1;P++)for(let U=0;U<V-1;U++){let O=R+P*V+U,D=O+1,H=O+V,J=H+1;C?this.idx.push(O,D,J,O,J,H):this.idx.push(O,J,D,O,H,J)}}return this.normals(y,f,p),this}face(t,e,n,s,r,o={}){let l=o.rnd,a=o.b??.035,c=o.D??.16,u=o.res||.22,h=l()*400,d=l()*7,g=l()*7,m=l(),y=(o.push??.03)*(l()-.5)*2,f=o.bump??.016,p=(P,U)=>{let O=Math.max(1,Math.round((U-P-2*a)/u)),D=[[P,-c,.04],[P,-a,.38],[P+a*.35,-a*.35,.8]];for(let H=0;H<=O;H++)D.push([P+a+(U-P-2*a)*H/O,0,1]);return D.push([U-a*.35,-a*.35,.8],[U,-a,.38],[U,-c,.04]),D},x=p(t,e),M=p(n,s),_=this.idx.length,w=this.n,S=x.length,v=(l()-.5)*.02,T=(l()-.5)*.02,z=(t+e)/2,F=(n+s)/2,G=l()<(o.breakage??.25)?[l()<.5?t:e,l()<.5?n:s,l.r(.12,.3)]:null;this.grow(x.length*M.length);let q=(P,U,O)=>P<O?P+U:P-U;for(let[P,U,O]of M)for(let[D,H,J]of x){let Q=Math.min(H,U),Z=r(D,P,0),et=me(Z[0]*2.3+h,Z[1]*2.3,Z[2]*2.3,3),at=me(Z[0]*9+h,Z[1]*9,Z[2]*9,2),ot=0,Et=Q<0?1:0;if(Q+=y+(D-z)*v+(P-F)*T+f*(et*2+at*.7)-Et*a*1.4*Math.max(0,at*2+et),G){let St=Math.hypot(D-G[0],P-G[1])+at*.1;if(St<G[2]){let Zt=(1-St/G[2])*.14;Q-=Zt,ot=Math.min(1,Zt*14)}}let Rt=r(D+at*.012*Et,P+et*.02*Et,Q);this.v(Rt[0],Rt[1],Rt[2],q(D,H,z)+d,q(P,U,F)+g,Math.min(J,O),m,o.moss||0,ot)}let N=r(z,F,0),I=r(z+.01,F,0),k=r(z,F+.01,0),X=r(z,F,.01),V=[0,1,2].map(P=>I[P]-N[P]),b=[0,1,2].map(P=>k[P]-N[P]),R=[0,1,2].map(P=>X[P]-N[P]),C=(V[1]*b[2]-V[2]*b[1])*R[0]+(V[2]*b[0]-V[0]*b[2])*R[1]+(V[0]*b[1]-V[1]*b[0])*R[2];for(let P=0;P<M.length-1;P++)for(let U=0;U<S-1;U++){let O=w+P*S+U,D=O+1,H=O+S,J=H+1;C>0?this.idx.push(O,D,J,O,J,H):this.idx.push(O,J,D,O,H,J)}this.normals(_,w,null)}bricks(t,e,n,s,r,o){let l=o.rnd,a=o.gap??.018,c=n,u=0;for(;c<s-.03;){let h=l.r(...o.h);c+h>s-o.h[0]*.6&&(h=s-c);let d=t;o.wrap&&(d+=l()*0);let g=!0;for(;d<e-.03;){let m=l.r(...o.w)*(g&&u%2?.6:1);g=!1,d+m>e-o.w[0]*.55&&(m=e-d),o.skip&&o.skip(d+m/2,c+h/2,m,h,d,c)||this.face(d+a/2,d+m-a/2,c+a/2,c+h-a/2,o.warp?o.warp(d+m/2,c+h/2,r,l):r,o),d+=m}c+=h,u++}}grid(t,e,n,s={}){let r=this.idx.length,o=this.n;this.grow((t+1)*(e+1));for(let a=0;a<=e;a++)for(let c=0;c<=t;c++){let u=c/t,h=a/e,d=n(u,h),g=s.uv?s.uv(u,h,d):[u,h],m=s.aux?s.aux(u,h,d):[1,.5,0,0];this.v(d[0],d[1],d[2],g[0],g[1],m[0],m[1],m[2],m[3])}let l=t+1;for(let a=0;a<e;a++)for(let c=0;c<t;c++){let u=o+a*l+c,h=u+1,d=u+l,g=d+1;s.flip?this.idx.push(u,g,h,u,d,g):this.idx.push(u,h,g,u,g,d)}if(this.normals(r,o,null),s.wrapU)for(let a=0;a<=e;a++){let c=(o+a*l)*3,u=c+t*3,h=this.nn;for(let d=0;d<3;d++)h[c+d]=h[u+d]=(h[c+d]+h[u+d])/2;for(let d of[c,u]){let g=Math.hypot(h[d],h[d+1],h[d+2])||1;h[d]/=g,h[d+1]/=g,h[d+2]/=g}}return this}lathe(t,e={}){let n=e.seg||24,s=e.c||[0,0,0],r=e.sub||1,o=[];for(let d=0;d<t.length-1;d++)for(let g=0;g<r;g++)o.push([t[d][0]+(t[d+1][0]-t[d][0])*g/r,t[d][1]+(t[d+1][1]-t[d][1])*g/r]);o.push(t[t.length-1]);let l=o.length-1,a=e.rough||0,c=e.seed||0,u=[0];for(let d=1;d<=l;d++)u.push(u[d-1]+Math.hypot(o[d][0]-o[d-1][0],o[d][1]-o[d-1][1]));let h=e.tone??.5;return this.grid(n,l,(d,g)=>{let m=Math.round(g*l),[y,f]=o[m],p=-d*Math.PI*2,x=y;e.flute&&(x*=1-e.flute[1]*Math.pow(Math.abs(Math.cos(p*e.flute[0]/2)),1.5)*(e.fluteMask?e.fluteMask(f):1));let M=Math.cos(p)*x,_=Math.sin(p)*x,w=f;if(a){let S=me(M*4+c,f*4,_*4,3)*a,v=1+S/Math.max(.05,x);M*=v,_*=v,w+=S*.3}if(e.post){let S=e.post(M,w,_);M=S[0],w=S[1],_=S[2]}return[M+s[0],w+s[1],_+s[2]]},{wrapU:!0,uv:(d,g)=>[d*Math.max(.2,o[0][0])*6.283,u[Math.round(g*l)]],aux:(d,g,m)=>e.aux?e.aux(d,g,m):[1,h,e.moss||0,0]})}tube(t,e,n={}){let s=t.length,r=n.seg||7,o=new K,l=new K(.123,.3,.9),a=new K,c=f=>t[Math.max(0,Math.min(s-1,f))],u=this.idx.length,h=this.n,d=0;this.grow(s*(r+1));let g=n.seed||0,m=n.tone??.5;for(let f=0;f<s;f++){let p=c(f-1),x=c(f+1),M=c(f);o.set(x[0]-p[0],x[1]-p[1],x[2]-p[2]).normalize(),l.addScaledVector(o,-l.dot(o)),l.lengthSq()<1e-6&&l.set(o.y,o.z,o.x).addScaledVector(o,-o.dot(new K(o.y,o.z,o.x))),l.normalize(),a.crossVectors(o,l),f&&(d+=Math.hypot(M[0]-c(f-1)[0],M[1]-c(f-1)[1],M[2]-c(f-1)[2]));let _=typeof e=="function"?e(f/(s-1),f):e;for(let w=0;w<=r;w++){let S=w%r/r*Math.PI*2,v=Math.cos(S),T=Math.sin(S),z=_;n.rough&&(z*=1+n.rough*2*me(M[0]*6+v+g,M[1]*6+T,M[2]*6,2));let F=n.flat||1;this.v(M[0]+(l.x*v+a.x*T)*z,M[1]+(l.y*v+a.y*T)*z,M[2]+(l.z*v+a.z*T)*z*F,w/r*Math.max(.1,_*6.28),d,n.ao?n.ao(f/(s-1),M,l.z*v+a.z*T):1,m,n.moss||0,n.flex?n.flex(f/(s-1)):0)}}let y=r+1;for(let f=0;f<s-1;f++)for(let p=0;p<r;p++){let x=h+f*y+p,M=x+1,_=x+y,w=_+1;this.idx.push(x,w,_,x,M,w)}this.normals(u,h,null);for(let f=0;f<s;f++){let p=(h+f*y)*3,x=p+r*3,M=this.nn;for(let _=0;_<3;_++)M[p+_]=M[x+_]=(M[p+_]+M[x+_])/2}return this}add(t,e,n={}){let s=t.attributes.position.array,r=t.attributes.normal.array,o=t.attributes.uv.array,l=t.attributes.aux.array,a=s.length/3,c=this.n,u=e.elements;this.grow(a);let h=e.determinant()<0;for(let g=0;g<a;g++){let m=s[g*3],y=s[g*3+1],f=s[g*3+2],p=r[g*3],x=r[g*3+1],M=r[g*3+2],_=this.v(u[0]*m+u[4]*y+u[8]*f+u[12],u[1]*m+u[5]*y+u[9]*f+u[13],u[2]*m+u[6]*y+u[10]*f+u[14],o[g*2]+(n.uo||0),o[g*2+1]+(n.vo||0),l[g*4],l[g*4+1],l[g*4+2]+(n.moss||0),l[g*4+3]),w=u[0]*p+u[4]*x+u[8]*M,S=u[1]*p+u[5]*x+u[9]*M,v=u[2]*p+u[6]*x+u[10]*M,T=Math.hypot(w,S,v)||1;this.nn[_*3]=w/T,this.nn[_*3+1]=S/T,this.nn[_*3+2]=v/T}let d=t.index.array;for(let g=0;g<d.length;g+=3)this.idx.push(c+d[g],c+d[g+(h?2:1)],c+d[g+(h?1:2)]);return this}};function Wd(i,t=5){let e=jt(i*31+5),n=new Ft,s=[];for(let a=0;a<9;a++){let c=e()*6.283,u=e()*2-1,h=Math.sqrt(1-u*u);s.push([Math.cos(c)*h,u,Math.sin(c)*h,e.r(.52,.86)])}let r=t*2,o=new Map,l=[[0,1,2,1],[0,1,2,-1],[1,2,0,1],[1,2,0,-1],[2,0,1,1],[2,0,1,-1]];for(let[a,c,u,h]of l){let d=n.n;for(let g=0;g<=r;g++)for(let m=0;m<=r;m++){let y=[0,0,0];y[a]=m/r*2-1,y[c]=g/r*2-1,y[u]=h;let f=Math.round(y[0]*999)*4e6+Math.round(y[1]*999)*2001+Math.round(y[2]*999),p=Math.hypot(...y),x=1,M=y.map(v=>v/p);for(let v of s){let T=M[0]*v[0]+M[1]*v[1]+M[2]*v[2];T>0&&(x=Math.min(x,v[3]/T))}x*=1+.16*me(M[0]*2.5+i*7,M[1]*2.5,M[2]*2.5,3);let _=M[1]*x,w=n.v(M[0]*x,_,M[2]*x,y[a]*.5+i,y[c]*.5,.35+.65*Math.min(1,Math.max(0,(_+.75)/.7)),.5,0,.35),S=o.get(f);S?S.push(w):o.set(f,[w])}for(let g=0;g<r;g++)for(let m=0;m<r;m++){let y=d+g*(r+1)+m,f=y+1,p=y+r+1,x=p+1;h>0?n.idx.push(y,f,x,y,x,p):n.idx.push(y,x,f,y,p,x)}}return n.normals(0,0,o),n.build()}var ze=(i,t,e,n=0,s=0,r=0,o=1,l=o,a=o)=>new Yt().compose(new K(i,t,e),new Vn().setFromEuler(new mi(n,s,r,"YXZ")),new K(o,l,a));var qd=`
attribute vec4 aux; varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA;
void main(){
  vec4 l=vec4(position,1.); vec3 n=normal; vec2 uo=vec2(0.);
  #ifdef USE_INSTANCING
  l=instanceMatrix*l; n=mat3(instanceMatrix)*n; uo=instanceMatrix[3].xz*.37;
  #endif
  vL=l.xyz; vec4 w=modelMatrix*l; vP=w.xyz; vN=mat3(modelMatrix)*n; vU=uv+uo; vA=aux;
  gl_Position=projectionMatrix*viewMatrix*w;
}`,Xd=`
uniform vec4 uMoss;   // x \uC774\uB07C \uC591, y \uD48D\uD654(0 \uC2E4\uB0B4\uC758 \uB530\uB73B\uD55C \uC0AC\uC554 \u2026 1 \uBC14\uAE65\uC758 \uD68C\uB179\uC0C9), z \uBC14\uB2E5 \uC816\uC74C, w \uBC14\uB2E5 \uB192\uC774
uniform vec3 uTone;   // \uB3CC\uC758 \uBC14\uD0D5\uC0C9\uC5D0 \uACF1\uD558\uB294 \uAC12
vec3 bumpN(vec3 N, vec2 uv, vec2 n){
  vec3 q0=dFdx(vP), q1=dFdy(vP); vec2 s0=dFdx(uv), s1=dFdy(uv);
  vec3 a=cross(q1,N), b=cross(N,q0); vec3 T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float m=max(dot(T,T),dot(B,B));
  return m<1e-12?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(m));
}
void stone(inout Surf s, vec3 Ng, vec2 uv, vec4 A, float nk){
  vec4 d=texture(tStone,uv*.667), e=texture(tStone,uv*2.6+.31);
  float dist=length(uCam-vP), fine=sat(1.3-dist*.16);
  vec2 n=(d.xy*2.-1.)+(e.xy*2.-1.)*.62*fine; 
  float hgt=d.z+(e.z-.5)*.35*fine;
  vec4 mV=texture(tMacro,vec2(vL.x+vL.z*.93,vL.y)*.2), mH=texture(tMacro,vL.xz*.2+.43); vec4 m=mix(mV,mH,smoothstep(.35,.75,abs(Ng.y)));
  s.N=bumpN(s.N,uv,n*nk);
  // \uC0AC\uC554: \uD669\uAC08\uC0C9\uC5D0\uC11C \uBD89\uC740 \uCE35\uAE4C\uC9C0
  vec3 c=mix(vec3(.345,.265,.185),vec3(.53,.435,.315),smoothstep(.25,.72,m.b+.3*(d.w-.5)));
  c=mix(c,vec3(.40,.245,.155),.5*smoothstep(.55,.9,d.w+.25*(A.y-.5)));
  vec3 grey=mix(vec3(.19,.195,.165),vec3(.37,.365,.31),smoothstep(.3,.75,m.b)); c=mix(c,grey,uMoss.y*.82);
  c*=.74+.5*A.y; c=mix(c,c*1.35+.02,A.w*.6); c*=uTone;
  c*=mix(1.,.34,smoothstep(.52,.86,m.g)*(.35+.65*uMoss.y)*(1.-.6*A.w));
  c=mix(c,vec3(.50,.52,.42)*(.7+.5*hgt),m.a*uMoss.y*.75);
  float pore=smoothstep(.18,.52,hgt); c*=.50+.58*pore;
  s.rough=mix(.93,.78,smoothstep(.4,.8,m.g));
  s.cav=mix(.30,1.,pore)*mix(.16,1.,A.x); s.ao=A.x*mix(.55,1.,pore);
  // \uBC14\uB2E5\uC758 \uC816\uC740 \uC790\uB9AC
  float wet=uMoss.z*smoothstep(.40,.60,mH.b+.25*(.5-hgt))*smoothstep(.6,.9,Ng.y); c*=1.-.45*wet; s.rough=mix(s.rough,.22,wet); s.N=normalize(mix(s.N,Ng,wet*.72));
  // \uD55C \uD53D\uC140 \uC548\uC5D0\uC11C \uD718\uB294 \uBAA8\uC11C\uB9AC\uB294 \uBC18\uC0AC\uB97C \uB113\uAC8C \uD3B8\uB2E4(\uC816\uC740 \uD310\uC11D \uAC00\uC7A5\uC790\uB9AC\uAC00 \uC810\uC120\uCC98\uB7FC \uAE5C\uBE61\uC774\uC9C0 \uC54A\uAC8C)
  { vec3 a=dFdx(Ng),b=dFdy(Ng); float r2=s.rough*s.rough; s.rough=sqrt(sqrt(min(r2*r2+min(dot(a,a)+dot(b,b),.6),1.))); }
  // \uC774\uB07C
  float low=exp(-max(vL.y-uMoss.w,0.)*1.5);
  float mk=m.r+.34*max(Ng.y,-.25)+.17*low+.20*(1.-A.x)+.18*(.5-hgt)+uMoss.x+A.z-.5; mk=smoothstep(.50,.63,mk);
  if(mk>0.){ vec4 f=texture(tStone,uv*4.3+.7); vec3 g=mix(vec3(.030,.052,.010),vec3(.115,.165,.028),smoothstep(.25,.8,f.z*.6+m.r*.5)); g=mix(g,vec3(.15,.13,.035),.35*smoothstep(.55,.8,m.b));
    c=mix(c,g*(.65+.6*f.z),mk); s.rough=mix(s.rough,1.,mk); s.N=normalize(mix(s.N,normalize(Ng+(s.N-Ng)*.5+.55*vec3(f.x-.5,0.,f.y-.5)),mk)); s.cav=mix(s.cav,mix(.45,1.,f.z)*mix(.3,1.,A.x),mk); }
  s.alb=c;
}
`,xx=Bn+`
varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA;
`+Xd+`
void main(){
  #ifdef CLIP
  if(vP.z<uDoorZ+(vP.y>.03&&vP.y<3.99?.5:0.)) discard; // \uBCBD\uC740 \uBB38\uC774 \uC55E\uC138\uC6B4 \uAE30\uB465 \uC544\uCE58\uAE4C\uC9C0\uB9CC, \uBC14\uB2E5\uACFC \uCC9C\uC7A5\uC740 \uBB38 \uBCBD\uAE4C\uC9C0 \uADF8\uB9B0\uB2E4
  #endif
  Surf s; s.P=vP; s.V=normalize(uCam-vP); s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; s.trans=vec3(0.); s.metal=0.;
  stone(s,s.N,vU,vA,1.15);
  gl_FragColor=vec4(fogged(lightAll(s),vP),1.);
}`,bn=(i,t,e,n,s=!1,r={})=>Sn({vs:qd,fs:xx,defines:{...s?{CLIP:1}:{}},uniforms:{uMoss:{value:new $t(i,t,e,n)},uTone:{value:new kt(...r.tone||[1,1,1])}},side:r.side}),_x=`
uniform sampler2D tRelief; uniform vec2 uRelSize; uniform float uRelDepth; uniform vec4 uRelUv;
varying vec3 vP,vN,vL,vTL,vBL; varying vec2 vU,vR; varying vec4 vA;
void main(){
  vec2 r=uRelUv.xy+uv*uRelUv.zw; float h=textureLod(tRelief,r,1.).b;
  vec4 l=vec4(position.xy*uRelSize,h*uRelDepth*step(.001,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))),1.); mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
  l=instanceMatrix*l; M=modelMatrix*instanceMatrix;
  #endif
  vL=l.xyz; vec4 w=modelMatrix*l; vP=w.xyz; vTL=normalize(M[0].xyz)*sign(uRelUv.z); vBL=normalize(M[1].xyz); vN=normalize(M[2].xyz);
  vR=r; vU=position.xy*uRelSize+M[3].xz*.7; vA=vec4(1.,.5,0.,0.);
  gl_Position=projectionMatrix*viewMatrix*w;
}`,yx=Bn+`
varying vec3 vP,vN,vL,vTL,vBL; varying vec2 vU,vR; varying vec4 vA; uniform float uTint,uPig;
`+Xd+`
void main(){
  #ifdef CLIP
  if(vP.z<uDoorZ) discard;
  #endif
  vec4 h=texture(tRelief,vR); Surf s; s.P=vP; s.V=normalize(uCam-vP); s.trans=vec3(0.); s.metal=0.;
  gTL=normalize(vTL); gBL=normalize(vBL); gNL=normalize(vN); gRuv=vR; gRh=h.b;
  vec2 n=h.xy*2.-1.; float nz=sqrt(max(1.-dot(n,n),.04));
  s.N=normalize(gTL*n.x+gBL*n.y+gNL*nz);
  vec4 A=vA; A.x=clamp(.30+.70*smoothstep(.05,.62,h.b),0.,1.); 
  stone(s,gNL,vU,A,.45);
  // \uC218\uBC31 \uB144\uC744 \uBC84\uD2F4 \uC548\uB8CC: \uBC14\uD0D5\uC740 \uCCAD\uB85D, \uC911\uAC04 \uAE4A\uC774\uB294 \uBD89\uC740 \uD759, \uAC00\uC7A5 \uB192\uC740 \uACF3\uC740 \uB2F3\uC544\uC11C \uB9E8\uB3CC
  if(uPig>0.){ vec4 w=texture(tMacro,vU*.31+.17); float keep=smoothstep(.36,.60,w.b*.55+texture(tNoise,vU*.9).r*.62-.08*w.g); vec3 pg=mix(vec3(.050,.155,.140),vec3(.40,.095,.050),smoothstep(.20,.34,h.b)); float a=uPig*keep*(1.-smoothstep(.44,.66,h.b)); s.alb=mix(s.alb,pg*(.55+.9*s.cav),a*.86); }
  s.alb*=mix(.62,1.12,smoothstep(.08,.75,h.b))*uTint; s.cav=max(s.cav,.55);
  gl_FragColor=vec4(fogged(lightAll(s),vP),1.);
}`,Xn=(i,t,e,n,s,r={})=>Sn({vs:_x,fs:yx,defines:{RELIEF:1,...r.clip?{CLIP:1}:{}},uniforms:{tRelief:{value:i},uRelSize:{value:new zt(...t)},uRelDepth:{value:e},uRelUv:{value:new $t(...r.uv||[0,0,1,1])},uMoss:{value:new $t(n,s,0,r.floorY||0)},uTone:{value:new kt(...r.tone||[1,1,1])},uTint:{value:r.tint||1},uPig:{value:r.pig||0}}}),Yn=(i,t,e,n)=>{let s=new xs(1,1,e,n);return s.boundingSphere=new xi(new K,Math.hypot(i,t)/2+.15),s},Yd=(i={})=>new Ie({defines:{...i.flex?{FLEX:1}:{}},uniforms:{uL:{value:new $t},uAx:{value:new $t},uT:ft.uT,uPush:ft.uPush},vertexShader:(i.flex?$r:"")+`
    uniform vec4 uL,uAx; uniform float uT; attribute vec4 aux; varying vec3 vD;
    void main(){ vec4 l=vec4(position,1.);
      #ifdef USE_INSTANCING
      l=instanceMatrix*l;
      #endif
      vec3 w=(modelMatrix*l).xyz;
      #ifdef FLEX
      w=wind(w,aux.w*2.,aux.y*40.,uT);
      #endif
      vec3 D=w-uL.xyz; vD=D; float d=length(D); D/=d; float c=dot(D,vec3(uAx.x,0.,uAx.y));
      vec2 st=vec2(dot(D,vec3(uAx.y,0.,-uAx.x)),D.y)/max(1.+c,.03)/2.05;
      gl_Position=vec4(st,d/9.*2.-1.,1.); }`,fragmentShader:"uniform vec4 uL,uAx; varying vec3 vD; void main(){ float d=length(vD); if(d<.17||dot(vD,vec3(uAx.x,0.,uAx.y))/d<-.75) discard; gl_FragColor=vec4(1.); }",side:Ne}),to=(i={})=>new Ie({uniforms:{tLeaf:{value:i.leaf||null}},defines:{...i.leaf?{LEAF:1}:{}},vertexShader:`varying vec2 vU; void main(){ vec4 l=vec4(position,1.); vU=uv;
    #ifdef USE_INSTANCING
    l=instanceMatrix*l;
    #endif
    gl_Position=projectionMatrix*viewMatrix*modelMatrix*l; }`,fragmentShader:`uniform sampler2D tLeaf; varying vec2 vU; void main(){
    #ifdef LEAF
    if(texture(tLeaf,vU).a<.5) discard;
    #endif
    gl_FragColor=vec4(1.); }`,side:Ne}),Ss=(i,t={})=>Sn({vs:$r+`uniform float uT; attribute vec4 aux; varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA;
  void main(){ vec4 l=vec4(position,1.); vec3 n=normal;
    #ifdef USE_INSTANCING
    l=instanceMatrix*l; n=mat3(instanceMatrix)*n;
    #endif
    vL=l.xyz; vec3 w=(modelMatrix*l).xyz; if(aux.w>0.) w=wind(w,aux.w*2.,aux.y*40.,uT); vP=w; vN=mat3(modelMatrix)*n; vU=uv; vA=aux; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,fs:Bn+`varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; uniform vec4 uMoss; uniform vec3 uBark;
  vec3 bumpN(vec3 N, vec2 uv, vec2 n){ vec3 q0=dFdx(vP),q1=dFdy(vP); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,N),b=cross(N,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float m=max(dot(T,T),dot(B,B)); return m<1e-12?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(m)); }
  void main(){
    #ifdef CLIP
    if(vP.z<uDoorZ) discard;
    #endif
    Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 Ng=normalize(vN); s.metal=0.; s.trans=vec3(0.);
    vec2 uv=vec2(vU.y*.35,vU.x*1.9); vec4 d=texture(tStone,uv), e=texture(tStone,vU*1.7);
    s.N=bumpN(Ng,uv,(d.xy*2.-1.)*1.1); float pore=smoothstep(.2,.55,d.z);
    vec4 m=texture(tMacro,vec2(vL.x+vL.z,vL.y)*.33);
    vec3 c=uBark*(.55+.9*e.z)*(.55+.6*pore); c=mix(c,c*vec3(1.25,1.2,1.1)+.01,smoothstep(.5,.7,m.b));
    float mk=smoothstep(.50,.64,m.r+.34*Ng.y+uMoss.x+vA.z+.14*(.5-d.z)); vec3 g=mix(vec3(.028,.050,.010),vec3(.115,.170,.028),e.z); c=mix(c,g,mk);
    s.alb=c; s.rough=mix(.82,1.,mk); s.ao=vA.x*(.6+.4*pore); s.cav=mix(.35,1.,pore)*mix(.35,1.,vA.x);
    gl_FragColor=vec4(fogged(lightAll(s),vP),1.); }`,defines:t.clip?{CLIP:1}:{},uniforms:{uPush:ft.uPush,uMoss:{value:new $t(i,0,0,0)},uBark:{value:new kt(...t.color||[.17,.135,.095])}}}),eo=i=>Sn({vs:qd,fs:Bn+`varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; uniform vec3 uCol; uniform vec2 uRM;
  void main(){
    #ifdef CLIP
    if(vP.z<uDoorZ) discard;
    #endif
    Surf s; s.P=vP; s.V=normalize(uCam-vP); s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; vec4 d=texture(tStone,vU*3.);
    s.alb=uCol*(.55+.9*d.z); s.rough=clamp(uRM.x+.3*(d.w-.5),.08,1.); s.metal=uRM.y; s.trans=vec3(0.); s.ao=vA.x; s.cav=vA.x; gl_FragColor=vec4(fogged(lightAll(s),vP),1.); }`,defines:i.clip?{CLIP:1}:{},uniforms:{uCol:{value:new kt(...i.color)},uRM:{value:new zt(i.rough??.6,i.metal??0)}},side:i.side});var Ts=Math.PI/180,rn=(i,t=0,e=1)=>Math.min(e,Math.max(t,i)),en=(i,t,e)=>i+(t-i)*e,ie=(i,t,e)=>{let n=rn((e-i)/(t-i));return n*n*(3-2*n)},bs=(i,t,e)=>{let n=rn((e-i)/(t-i));return n*n*n*(n*(n*6-15)+10)},ke={half:1.8,bay:2,bay0:-1,doorRest:-9.9,doorZ:-12.9,hall:{x:0,z:-22.2,R:8,floor:-4.2},facing:60*Ts},sn=ke.hall,Ti=(i,t,e)=>[sn.x+t*Math.sin(i*Ts),e,sn.z+t*Math.cos(i*Ts)],ue=[sn.x,-1.93,sn.z],gh=class{constructor(t,e,n=null,s=null){let r=t.length,o=new Float64Array(r),l=new Float64Array(r),a=new Float64Array(r),c=new Float64Array(r);for(let h=1;h<r-1;h++){let d=t[h]-t[h-1],g=t[h+1]-t[h];o[h]=d,l[h]=2*(d+g),a[h]=g,c[h]=6*((e[h+1]-e[h])/g-(e[h]-e[h-1])/d)}if(l[0]=l[r-1]=1,n!==null){let h=t[1]-t[0];l[0]=2*h,a[0]=h,c[0]=6*((e[1]-e[0])/h-n)}if(s!==null){let h=t[r-1]-t[r-2];l[r-1]=2*h,o[r-1]=h,c[r-1]=6*(s-(e[r-1]-e[r-2])/h)}for(let h=1;h<r;h++){let d=o[h]/l[h-1];l[h]-=d*a[h-1],c[h]-=d*c[h-1]}let u=new Float64Array(r);u[r-1]=c[r-1]/l[r-1];for(let h=r-2;h>=0;h--)u[h]=(c[h]-a[h]*u[h+1])/l[h];this.ts=t,this.ys=e,this.m=u}at(t){let{ts:e,ys:n,m:s}=this,r=e.length;t=rn(t,e[0],e[r-1]);let o=0;for(;o<r-2&&t>e[o+1];)o++;let l=e[o+1]-e[o],a=(e[o+1]-t)/l,c=1-a;return a*n[o]+c*n[o+1]+((a*a*a-a)*s[o]+(c*c*c-c)*s[o+1])*l*l/6}},Jd=(i,t,e)=>{let n=i.map(r=>r[0]),s=[0,1,2].map(r=>new gh(n,i.map(o=>o[1][r]),t?t[r]:null,e?e[r]:null));return(r,o=[])=>(o[0]=s[0].at(r),o[1]=s[1].at(r),o[2]=s[2].at(r),o)},io=Jd([[0,[.5,1,7.3]],[1.4,[.06,1.08,5.35]],[2.7,[-.1,1.27,3.4]],[4,[.02,1.46,1.38]],[5.2,[.05,1.57,-.52]],[6.6,[-.03,1.6,-2.72]],[8,[0,1.6,-4.9]],[9.3,[0,1.6,-6.85]],[10.7,[0,1.6,-8.95]],[12,[0,1.6,-10.9]],[12.7,[0,1.61,-11.95]],[13.4,[0,1.59,-13.06]],[14,Ti(2.2,7.9,1.37)],[14.7,Ti(10.5,6.6,.76)],[15.4,Ti(22.5,5.78,-.18)],[16.1,Ti(34.5,5.15,-1.08)],[16.7,Ti(42,4.58,-1.58)],[17.2,Ti(45.8,4.14,-1.8)],[18,Ti(49.5,3.6,-1.89)],[18.7,Ti(54.2,3.2,-1.91)],[19.3,Ti(58.6,2.85,-1.91)],[20,Ti(61.5,2.5,-1.91)]]),Mx=Jd([[0,[-.5,1.95,-1]],[1.4,[-.2,1.85,-1.5]],[2.7,[.05,1.65,-3]],[4,[.05,1.62,-6]],[5.2,[0,1.6,-10]],[6.6,[0,1.6,-15]],[8,[0,1.6,-18]],[9.3,[0,1.6,-20]],[10.7,[0,1.6,-22]],[12,[0,1.6,-24]],[12.7,[0,1.1,sn.z-.6]],[13.4,[.04,-.45,sn.z-.3]],[14,[.1,-1.1,sn.z-.1]],[14.7,[.1,-1.5,sn.z]],[15.4,[.05,-1.74,sn.z]],[16.1,[0,-1.86,sn.z]],[16.7,[-.07,-1.9,sn.z+.07]],[17.2,[-.18,-1.9,sn.z+.185]],[18,[-.18,-1.9,sn.z+.21]],[18.7,[-.07,-1.925,sn.z+.09]],[19.3,[0,-1.93,sn.z]],[20,[0,-1.93,sn.z]]]),vh=i=>2*Math.atan(18/i)/Ts,Zd=(i,t,e)=>vh(Math.exp(en(Math.log(i),Math.log(t),e)));function $d(i){return i<4.4?Zd(24,28,bs(3.6,4.4,i)):i<8?en(vh(28),70,bs(7.4,8,i)):i<12?en(70,30,ie(8,12,i)):i<15.3?en(30,vh(35),bs(12,13,i)):Zd(35,85,bs(15.3,16.5,i))}var Sx=i=>18/Math.tan(i*Ts/2),bx=[],jd=i=>io(i,bx)[2],Tx=i=>Math.tan($d(i)*Ts/2),wx=(jd(8)-ke.doorRest)*Math.tan(35*Ts),_l=i=>jd(i)-wx/(Tx(i)*(1+.03*ie(11.5,12,i))),Kd=13.25,Qd=_l(12),tf=(_l(12)-_l(11.99))/.01;function or(i){if(i<=8)return ke.doorRest;if(i<=12)return _l(i);if(i>=Kd)return ke.doorZ;let t=Kd-12,e=(i-12)/t,n=e*e,s=n*e,r=s*e,o=r*e;return Qd*(1-10*s+15*r-6*o)+tf*t*(e-6*s+8*r-3*o)+ke.doorZ*(10*s-15*r+6*o)}function Ex(i){if(i<=12)return 0;let t=rn((i-12)/.35),e=tf*.35*(t-t*t*t+t*t*t*t/2);return or(i)-Qd-e}var yl=[6.5,7],ws=[];for(let i=0;i<12;i++){let t=ke.bay0-.21-ke.bay*i,e=4+.5*i;if(t<ke.doorRest+.1){e=99;for(let n=8;n<=12;n+=.005)if(or(n)<t-.45){e=n;break}e>12&&t>or(12)&&(e=11.95)}ws.push({z:t,side:i%2?1:-1,at:e})}var Ml=[13.05,13.4,13.75,14.1,14.45,14.8],Sl=[16.55,16.95],no=(i,t)=>Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2]);function Ax(i,t){let e=[[0,1/Math.max(1.2,t[2]+.2),1.4],[3.6,1/Math.max(1.2,t[2]+.2),1.8],[4.6,.2222222222222222,2.8],[7.6,.2,4],[8,1/Math.max(1,t[2]-or(i)),4],[12,1/Math.max(1,t[2]-or(i)),4],[13.2,1/no(t,ue),2.8],[15.3,1/no(t,ue),2.8],[16.3,1/no(t,ue),1.4],[20,1/no(t,ue),1.4]],n=0;for(;n<e.length-2&&i>e[n+1][0];)n++;let s=ie(e[n][0],e[n+1][0],i),r=en(e[n][1],e[n+1][1],s),o=en(e[n][2],e[n+1][2],s),l=bs(17,17.6,i)*(1-bs(18.2,18.8,i));if(l>0){let a=no(t,ue)+sn.R-.25;r=en(r,1/a,l)}return{dist:1/r,N:o,rack:l}}var xh=[{at:0,name:"\uBC00\uB9BC",tech:"\uC804\uACBD \uD504\uB808\uC774\uBC0D"},{at:4,name:"\uB3CC \uBCF5\uB3C4",tech:"\uC870\uBA85 \uD050"},{at:8,name:"\uB3CC\uBB38",tech:"\uB3CC\uB9AC \uC90C"},{at:12,name:"\uC6D0\uD615 \uD640",tech:"\uBCFC\uB958\uBA54\uD2B8\uB9AD \uBE5B"},{at:16,name:"\uBCF4\uBB3C",tech:"\uB799 \uD3EC\uCEE4\uC2A4"}];function ef(i){let t=io(i,[]),e=Mx(i,[]),n=$d(i),s=xh[Math.min(4,Math.floor(i/4))],r=(1-.35*ie(3.5,5,i))*(1-ie(7.2,8,i))+.35*ie(12.2,13.5,i)*(1-.72*ie(15,16.5,i)),o=(u,h)=>Math.sin(i*u+h)*.6+Math.sin(i*u*2.13+h*1.7)*.3+Math.sin(i*u*3.71+h*2.9)*.1,l=ie(3.6,4.8,i)*(1-ie(7,8,i));t[0]+=.012*r*o(1.7,.4),t[1]+=.01*r*o(2.1,1.9)+.011*l*Math.sin(i*11.2);let a={yaw:.0045*r*o(1.3,3.1),pitch:.004*r*o(1.6,5.2),roll:.006*r*o(.9,7.7)+.003*l*Math.sin(i*5.6)},c=or(i);return{t:i,p:t,aim:e,fov:n,mm:Sx(n),shake:a,shot:s,focus:Ax(i,t),doorZ:c,corridorZ:Ex(i),doorDist:t[2]-c,open:bs(11.6,13.15,i),beam:ie(12.2,14.6,i),white:Math.max(ie(19.8,19.97,i),1-ie(.02,.34,i)),flash:Math.max(Math.pow(rn((i-19.5)/.46),1.7),Math.pow(1-rn(i/.85),2.2))}}var nf=i=>{let t=Math.sin(i*127.1)*43758.5453;return t-Math.floor(t)},ns=(i,t)=>{let e=Math.floor(i),n=i-e,s=n*n*(3-2*n);return nf(e+t*17.3)*(1-s)+nf(e+1+t*17.3)*s},sf=1.9,bl=class{constructor(){this.list=[],this.casters=new je,this.casters.matrixWorldAutoUpdate=!0,this.casterMats=[]}add(t){let e={group:null,power:1,cue:0,scale:1,axis:[0,1],seed:this.list.length*3.7+1,...t};return this.list.push(e),e}build(){let t=this.list.length,e=new Ft,n=new Ft;e.lathe([[0,-.02],[.05,0],[.056,.035],[.045,.05],[0,.05]],{seg:12,c:[0,-.02,0]}),e.lathe([[.04,-.34],[.046,-.325],[.046,-.285],[.04,-.27]],{seg:12}),e.tube([[0,-.31,-.03],[0,-.345,-.09],[0,-.34,-.15],[0,-.3,-.19]],.014,{seg:6}),e.lathe([[0,0],[.058,0],[.058,.016],[0,.018]],{seg:12,post:(h,d,g)=>[h,g-.3,d-.205]}),n.lathe([[0,-.52],[.019,-.51],[.024,-.3],[.03,-.04],[.032,0]],{seg:8,sub:2,rough:.01}),n.lathe([[.036,.02],[.056,.05],[.062,.1],[.052,.15],[.03,.175],[0,.18]],{seg:10,sub:2,rough:.05,seed:3,tone:.1}),this.metalGeo=e.build(),this.woodGeo=n.build(),this.metalMat=eo({color:[.2,.13,.07],rough:.5,metal:.8}),this.woodMat=eo({color:[.085,.05,.028],rough:.9});for(let h of this.list){if(h.bowl)continue;let d=new Nt(this.metalGeo,this.metalMat),g=new Nt(this.woodGeo,this.woodMat),m=new Ue;m.add(d,g),m.rotation.set(0,Math.atan2(h.axis[0],h.axis[1]),0),d.rotation.x=g.rotation.x=.24,m.scale.setScalar(h.scale),m.position.set(h.p[0],h.p[1]-.14*h.scale,h.p[2]),h.group.add(m),h.obj=m}let s=new Ji;s.setAttribute("position",new Ae(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),s.setIndex([0,1,2,0,2,3]),this.iA=new Fn(new Float32Array(t*4),4).setUsage(qr),this.iB=new Fn(new Float32Array(t*2),2).setUsage(qr),s.setAttribute("iA",this.iA),s.setAttribute("iB",this.iB),s.instanceCount=t;let r="uniform sampler2D tDepth; uniform vec2 uNF,uPx; float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); } float soft(float z,float k){ return clamp((lin(texture(tDepth,gl_FragCoord.xy*uPx).r)-z)/k,0.,1.); }";this.fxU={uT:ft.uT,tNoise:ft.tNoise,tDepth:{value:null},uNF:{value:null},uPx:{value:null}};let o={transparent:!0,depthTest:!1,depthWrite:!1,blending:ii,blendSrc:On,blendDst:On,premultipliedAlpha:!0};this.flameMat=new Ie({...o,uniforms:this.fxU,vertexShader:`attribute vec4 iA; attribute vec2 iB; varying vec2 vU; varying vec3 vI; varying float vZ; uniform vec3 uCam;
        void main(){ vU=position.xy; vI=vec3(iB.x,iB.y,iA.w); vec3 c=iA.xyz; vec3 f=c-cameraPosition; vec3 r=normalize(vec3(-f.z,0.,f.x)); vec3 w=c+r*position.x*.21*iA.w+vec3(0.,(position.y*.66-.085)*iA.w,0.); vec4 e=viewMatrix*vec4(w,1.); vZ=-e.z; gl_Position=projectionMatrix*e; if(iB.x<.002) gl_Position=vec4(2.,2.,2.,1.); }`,fragmentShader:`precision highp float; uniform float uT; uniform sampler2D tNoise; varying vec2 vU; varying vec3 vI; varying float vZ; ${r}
        void main(){ float s=vI.y, lv=min(vI.x,1.6); vec2 p=vU; float t=uT*1.15+s*7.;
          vec2 a=textureLod(tNoise,vec2(p.x*.16+s*.37,p.y*.30-t*.62),0.).rg-.5, b=textureLod(tNoise,vec2(p.x*.40-s*.21,p.y*.62-t*1.35),0.).gr-.5; float e=textureLod(tNoise,vec2(p.x*.9+s,p.y*1.1-t*2.1),0.).r-.5;
          p.x+=(a.x*1.5+b.x*.75+e*.28)*smoothstep(.02,.95,p.y)*1.15+.05*sin(t*2.3);
          float y=p.y/(.50+.34*lv)+ (a.y*.38+b.y*.30)*smoothstep(.1,.7,p.y);
          float w=.66*pow(max(y+.03,0.),.40)*pow(max(1.-y,0.),.80)+.0001;
          float d=1.-abs(p.x)/w; d=y<1.?d:-1.; float body=smoothstep(.0,.55,d+ (b.y+e)*.5*smoothstep(.15,.9,y)); float core=smoothstep(.34,1.10,d-(y-.18)*.80);
          float root=smoothstep(.0,.10,p.y);
          vec3 c=vec3(1.,.17,.012)*body*1.5+vec3(1.,.40,.045)*body*body*3.0+vec3(1.,.72,.26)*core*5.2; c*=mix(.6,1.,root); c+=vec3(.08,.16,.5)*.35*body*(1.-smoothstep(.0,.16,p.y));
          gl_FragColor=vec4(c*lv*1.5*soft(vZ,.06),0.); }`}),this.flames=new Nt(s,this.flameMat),this.flames.frustumCulled=!1;let l=14,a=new Ji;a.setAttribute("position",new Ae(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),a.setIndex([0,1,2,0,2,3]),this.eA=new Fn(new Float32Array(t*l*4),4).setUsage(qr);let c=new Float32Array(t*l*4),u=jt(5);for(let h=0;h<c.length;h++)c[h]=u();a.setAttribute("iA",this.eA),a.setAttribute("iR",new Fn(c,4)),a.instanceCount=t*l,this.K=l,this.emberMat=new Ie({...o,uniforms:this.fxU,vertexShader:`attribute vec4 iA,iR; varying vec2 vU; varying float vK,vZ; uniform float uT;
        void main(){ float k=fract(uT*(.28+.35*iR.x)+iR.y*7.); vec3 c=iA.xyz; float a=iR.z*6.283; c+=vec3(cos(a),0.,sin(a))*(.03+.16*k*k)+vec3(sin(uT*3.1+iR.w*30.),0.,cos(uT*2.7+iR.w*50.))*.05*k; c.y+=.12+k*(.55+.9*iR.w); vK=iA.w*(1.-k)*smoothstep(0.,.08,k)*step(.35,iR.y); vU=position.xy; vec4 e=viewMatrix*vec4(c,1.); float s=max(.0022+.0030*iR.w,.0007*-e.z); e.xy+=position.xy*s; vZ=-e.z; gl_Position=projectionMatrix*e; if(vK<.01) gl_Position=vec4(2.,2.,2.,1.); }`,fragmentShader:`precision highp float; varying vec2 vU; varying float vK,vZ; ${r} void main(){ float d=1.-dot(vU,vU); if(d<0.) discard; gl_FragColor=vec4(vec3(1.,.36,.06)*d*vK*16.*soft(vZ,.03),0.); }`}),this.embers=new Nt(a,this.emberMat),this.embers.frustumCulled=!1,this.fx=new je,this.fx.add(this.flames,this.embers),this.fx.matrixWorldAutoUpdate=!1,this.setShadow(512)}setShadow(t){this.sh&&(this.sh.depthTexture.dispose(),this.sh.dispose());let e=new Xe(t*3,t*2,Oe);e.compareFunction=si,e.minFilter=e.magFilter=_e,this.cell=t,this.sh=new Le(t*3,t*2,{depthTexture:e,depthBuffer:!0,generateMipmaps:!1}),ft.tTorchSh.value=e,pe.gl.setRenderTarget(this.sh),pe.gl.clear(!0,!0,!1)}caster(t,e={}){let n=e.flex?1:0;this.casterMats[n]=this.casterMats[n]||Yd(e);let s=t.isInstancedMesh?new En(t.geometry,this.casterMats[n],t.count):new Nt(t.geometry,this.casterMats[n]);t.isInstancedMesh&&(s.instanceMatrix=t.instanceMatrix),s.frustumCulled=!1,s.matrixAutoUpdate=!1,s.userData.src=t,s.userData.zone=e.zone,this.casters.add(s)}update(t,e,n,s){let r=[];for(let h=0;h<this.list.length;h++){let d=this.list[h],g=typeof d.cue=="function"?d.cue(t):d.cue,m=t-g,y=d.seed,f=m<=0?0:rn(m/.13)*(1+1.15*Math.exp(-m*5.5)-.35*Math.exp(-Math.pow((m-.42)*7,2))),p=.8+.26*ns(t*7.3,y)+.16*ns(t*17,y+3)-.1*Math.pow(ns(t*3.1,y+7),3)*2;f*=p;let x=d.group,M=x.position.x,_=x.position.y,w=x.position.z,S=d.w=d.w||[0,0,0];S[0]=d.p[0]+M,S[1]=d.p[1]+_,S[2]=d.p[2]+w;let v=x.visible&&f>.002,T=v?f:0;this.iA.setXYZW(h,S[0],S[1]+.03*d.scale,S[2],d.scale),this.iB.setXY(h,T,y);for(let V=0;V<this.K;V++)this.eA.setXYZW(h*this.K+V,S[0],S[1]+.05,S[2],T);if(!v)continue;let z=(S[0]-e[0])*n.dir[0]+(S[2]-e[2])*n.dir[1],F=Math.hypot(S[0]-e[0],S[1]-e[1],S[2]-e[2]),G=ie(-4.2,-2.6,z),q=x===n.past?G*n.pastK:n.hall?1:G;if(q<.01)continue;let N=d.sway?d.sway*(ns(t*1.3,y+23)*1.4+ns(t*2.9,y+29)*.6-1):0,I=.03*d.scale,k=Math.abs(d.axis[0])>.9?1.1:2,X=d.sway?1.1:2;r.push({x:S[0]+d.axis[1]*N+(ns(t*9.1,y+11)-.5)*I*k,y:S[1]+.17*d.scale+(ns(t*8.3,y+13)-.5)*I*1.6,z:S[2]-d.axis[0]*N+(ns(t*9.7,y+17)-.5)*I*X,i:f*d.power*q*6,dist:F,T:d,pri:F+(d.prio?-14*(1-n.hallK):0)+8*(1-q)})}this.iA.needsUpdate=this.iB.needsUpdate=this.eA.needsUpdate=!0,r.sort((h,d)=>h.pri-d.pri);let o=Math.min(ri,r.length),l=Math.min(4,s),a=Math.min(n.hall?l:s,o),c=h=>h<r.length?r[h].pri:o?r[r.length-1].pri+sf:0,u=en(c(a),c(Math.min(l,a)),n.slim);for(let h=0;h<o;h++)ft.uTorch.value[h].set(r[h].x,r[h].y,r[h].z,r[h].i);ft.uTorchN.value=o,ft.uShN.value=a;for(let h=0;h<Jr;h++)if(h<a){let d=r[h];ft.uShA.value[h].set(d.T.axis[0],d.T.axis[1],rn((u-d.pri)/sf),0)}else ft.uShA.value[h].set(0,1,0,0);this.ns=a,this.act=r}renderShadows(t){if(!this.ns)return;let e=pe.gl,n=this.cell;for(let s of this.casters.children){let r=s.userData.src;s.visible=s.userData.zone===void 0||s.userData.zone.includes(t),s.visible&&(r.updateWorldMatrix(!0,!1),s.matrix.copy(r.matrixWorld),s.matrixWorld.copy(r.matrixWorld))}e.setRenderTarget(this.sh),e.clear(!0,!0,!1);for(let s=0;s<this.ns;s++){for(let r of this.casterMats)r&&(r.uniforms.uL.value.copy(ft.uTorch.value[s]),r.uniforms.uAx.value.copy(ft.uShA.value[s]),r.uniformsNeedUpdate=!0);this.sh.viewport.set(s%3*n,Math.floor(s/3)*n,n,n),this.sh.scissor.copy(this.sh.viewport),this.sh.scissorTest=!0,e.setRenderTarget(this.sh),e.render(this.casters,Rx)}this.sh.scissorTest=!1,this.sh.viewport.set(0,0,this.sh.width,this.sh.height)}renderFx(t,e,n,s){this.fxU.tDepth.value=e.tDepth.value,this.fxU.uNF.value=e.uNF.value,this.fxU.uPx.value=e.uPx.value,pe.gl.setRenderTarget(t),pe.gl.render(this.fx,this.cam)}},Rx=new Ii;var Es=class{constructor(t,e){this.w=t,this.h=e,[this.A,this.B,this.C]=[0,1,2].map(()=>{let n=document.createElement("canvas");n.width=t,n.height=e;let s=n.getContext("2d");return s.fillStyle="#000",s.fillRect(0,0,t,e),s.fillStyle=s.strokeStyle="#fff",s.lineCap=s.lineJoin="round",s})}each(t){[this.A,this.B,this.C].forEach(t)}},nn=Math.PI*2,Ot=(i,t,e,n)=>{i.beginPath(),i.arc(t,e,n,0,nn),i.fill()},Oi=(i,t,e,n,s)=>{i.lineWidth=s,i.beginPath(),i.arc(t,e,n,0,nn),i.stroke()},ai=(i,t,e,n,s,r)=>{i.beginPath(),i.roundRect(t,e,n,s,r),i.fill()},Ui=(i,t)=>{i.beginPath(),t.forEach((e,n)=>n?i.lineTo(e[0],e[1]):i.moveTo(e[0],e[1])),i.closePath(),i.fill()},ye=(i,t,e)=>{i.lineWidth=e,i.beginPath(),t.forEach((n,s)=>s?i.lineTo(n[0],n[1]):i.moveTo(n[0],n[1])),i.stroke()},is=(i,t,e)=>{i.lineWidth=e,i.beginPath(),i.moveTo(t[0][0],t[0][1]);for(let n=1;n<t.length-1;n++){let s=t[n],r=t[n+1],o=n===t.length-2?r:[(s[0]+r[0])/2,(s[1]+r[1])/2];i.quadraticCurveTo(s[0],s[1],o[0],o[1])}i.stroke()},on=(i,t,e,n,s,r)=>{i.save(),i.translate(t,e),i.rotate(r),i.beginPath(),i.moveTo(0,0),i.bezierCurveTo(n*.3,-s*.5,n*.75,-s*.9,n,0),i.bezierCurveTo(n*.75,s*.9,n*.3,s*.5,0,0),i.fill(),i.restore()},As=(i,t,e,n,s,r,o=0,l=1)=>{i.lineWidth=r,i.beginPath();let a=Math.ceil(s*26);for(let c=0;c<=a;c++){let u=c/a,h=o+l*u*s*nn,d=n*(1-u*.86),g=t+Math.cos(h)*d,m=e+Math.sin(h)*d;c?i.lineTo(g,m):i.moveTo(g,m)}i.stroke()},so=(i,t,e,n,s,r,o)=>{let l=n/r;for(let a=0;a<r;a++){let c=t+a*l;ye(i,[[c+l*.08,e+s*.92],[c+l*.08,e+s*.12],[c+l*.72,e+s*.12],[c+l*.72,e+s*.66],[c+l*.38,e+s*.66],[c+l*.38,e+s*.42]],o)}};function ro(i,t,e,n,s={}){let{A:r,B:o,C:l}=i;Ot(r,t,e,n);let a=n;l.save(),l.translate(t,e),Oi(l,0,0,a*.9,a*.035),l.restore(),o.beginPath(),o.ellipse(t-a*.34,e-a*.1,a*.2,a*.115,-.08,0,nn),o.fill(),o.beginPath(),o.ellipse(t+a*.34,e-a*.1,a*.2,a*.115,.08,0,nn),o.fill(),l.lineWidth=a*.035,l.beginPath(),l.moveTo(t-a*.53,e-a*.08),l.quadraticCurveTo(t-a*.34,e+a*0,t-a*.15,e-a*.08),l.stroke(),l.beginPath(),l.moveTo(t+a*.53,e-a*.08),l.quadraticCurveTo(t+a*.34,e+a*0,t+a*.15,e-a*.08),l.stroke(),is(o,[[t-a*.58,e-a*.26],[t-a*.34,e-a*.4],[t-a*.1,e-a*.26]],a*.075),is(o,[[t+a*.58,e-a*.26],[t+a*.34,e-a*.4],[t+a*.1,e-a*.26]],a*.075),Ui(o,[[t-a*.055,e-a*.28],[t+a*.055,e-a*.28],[t+a*.15,e+a*.19],[t+a*.07,e+a*.24],[t-a*.07,e+a*.24],[t-a*.15,e+a*.19]]),o.beginPath(),o.ellipse(t,e+a*.46,a*.27,a*.1,0,0,nn),o.fill(),ye(l,[[t-a*.24,e+a*.46],[t+a*.24,e+a*.46]],a*.032),As(l,t-a*.52,e+a*.28,a*.13,1.5,a*.03,0,1),As(l,t+a*.52,e+a*.28,a*.13,1.5,a*.03,Math.PI,-1),Ot(o,t,e-a*.62,a*.085);for(let c of[-1,1])Ot(o,t+c*a*.2,e-a*.59,a*.05),Ot(o,t+c*a*.35,e-a*.53,a*.045);if(s.rays){let c=s.rays,u=n*1.1,h=s.r1||n*1.75;for(let d=0;d<c;d++){let g=d/c*nn-Math.PI/2;if(d%2){r.lineWidth=n*.1,r.beginPath();for(let y=0;y<=14;y++){let f=u+(h*.94-u)*y/14,p=g+Math.sin(y/14*9.4)*.045,x=t+Math.cos(p)*f,M=e+Math.sin(p)*f;y?r.lineTo(x,M):r.moveTo(x,M)}r.stroke()}else{let y=nn/c*.62;Ui(r,[[t+Math.cos(g-y/2)*u,e+Math.sin(g-y/2)*u],[t+Math.cos(g)*h,e+Math.sin(g)*h],[t+Math.cos(g+y/2)*u,e+Math.sin(g+y/2)*u]]),ye(l,[[t+Math.cos(g)*u*1.06,e+Math.sin(g)*u*1.06],[t+Math.cos(g)*h*.86,e+Math.sin(g)*h*.86]],n*.026)}}}}function ar(i,t,e,n,s){let{A:r,B:o,C:l}=i;ai(r,t,e,n,n,n*.22);let a=t+n/2,c=e+n/2,u=Math.floor(s()*7);if(Oi(l,a,c,n*.4,n*.02),u===0){Ot(o,a,c,n*.2),Oi(l,a,c,n*.12,n*.03);for(let h=0;h<8;h++)Ot(o,a+Math.cos(h/8*nn)*n*.33,c+Math.sin(h/8*nn)*n*.33,n*.05)}else if(u===1)As(l,a,c,n*.3,2,n*.06,s()*6);else if(u===2){for(let h=0;h<3;h++)ai(o,t+n*.18,e+n*(.2+h*.22),n*.64,n*.13,n*.06);Ot(o,t+n*.3,e+n*.86,n*.05),Ot(o,t+n*.5,e+n*.86,n*.05),Ot(o,t+n*.7,e+n*.86,n*.05)}else if(u===3)o.beginPath(),o.ellipse(a,c-n*.04,n*.27,n*.2,0,0,nn),o.fill(),Ot(l,a+n*.06,c-n*.05,n*.06),is(l,[[t+n*.2,e+n*.78],[a,e+n*.68],[t+n*.8,e+n*.78]],n*.05);else if(u===4)Ui(o,[[a,e+n*.15],[t+n*.85,c],[a,e+n*.85],[t+n*.15,c]]),Ot(l,a,c,n*.1);else if(u===5)for(let h=0;h<5;h++)on(o,a,e+n*.84,n*.62,n*.16,-Math.PI/2+(h-2)*.36);else ai(o,t+n*.2,e+n*.2,n*.26,n*.6,n*.08),ai(o,t+n*.54,e+n*.2,n*.26,n*.27,n*.08),ai(o,t+n*.54,e+n*.53,n*.26,n*.27,n*.08)}function Cx(i,t,e){let{A:n,B:s,C:r}=i,o=t*.045;n.lineWidth=o,n.strokeRect(o*.9,o*.9,t-o*1.8,e-o*1.8),r.lineWidth=t*.006,r.strokeRect(o*.9,o*.9,t-o*1.8,e-o*1.8)}function Px(i,t,e,n,s={}){let{A:r,B:o,C:l}=i,a=(h,d)=>[t+h*n,e+d*n],c=(h,d,g)=>ye(h,d.map(m=>a(...m)),g*n);for(let h=0;h<8;h++){let d=-Math.PI*(.42+h*.105),g=(.27-Math.abs(h-3)*.012)*n;on(r,...a(-.01,-.76),g,.075*n,d);let m=a(-.01,-.76);ye(l,[[m[0]+Math.cos(d)*g*.3,m[1]+Math.sin(d)*g*.3],[m[0]+Math.cos(d)*g*.9,m[1]+Math.sin(d)*g*.9]],.008*n)}c(r,[[-.05,-.32],[-.1,-.17],[-.17,-.03]],.085),c(r,[[.04,-.32],[.13,-.19],[.11,-.03]],.09),c(r,[[-.17,-.022],[-.08,-.018]],.045),c(r,[[.11,-.022],[.21,-.018]],.045),Ui(r,[a(-.13,-.6),a(.1,-.6),a(.075,-.33),a(-.085,-.33)]),Ui(r,[a(-.11,-.36),a(.1,-.36),a(.15,-.2),a(-.15,-.19)]),Ui(o,[a(.02,-.35),a(.1,-.35),a(.13,-.1),a(.06,-.09)]);for(let h=0;h<3;h++)c(l,[[.045+h*.01,-.28+h*.06],[.115+h*.005,-.285+h*.06]],.011);c(o,[[-.1,-.355],[.09,-.355]],.042);for(let h=0;h<4;h++)c(l,[[-.11+h*.03,-.3],[-.135+h*.03,-.2]],.009);c(r,[[-.09,-.56],[-.12,-.42],[.04,-.4]],.062),c(r,[[.07,-.56],[.19,-.44],[.27,-.55]],.066),c(o,[[.235,-.49],[.262,-.515]],.078),c(o,[[-.02,-.41],[.005,-.405]],.072);for(let h=0;h<7;h++){let d=Math.PI*(.08+h*.14);Ot(o,...a(-.01+Math.cos(d)*.095,-.6+Math.sin(d)*.075),.017*n)}c(r,[[-.01,-.62],[0,-.68]],.075),r.beginPath(),r.ellipse(...a(0,-.73),.088*n,.085*n,0,0,nn),r.fill(),Ui(r,[a(.05,-.8),a(.135,-.715),a(.095,-.7),a(.105,-.67),a(.05,-.645)]),c(o,[[-.085,-.785],[.075,-.8]],.038),Ot(o,...a(-.035,-.715),.033*n),Ot(l,...a(-.035,-.715),.012*n),c(l,[[.035,-.735],[.072,-.735]],.014),c(l,[[.06,-.682],[.1,-.684]],.009);let u=a(.33,-.64);if(s.item==="bowl"){r.beginPath(),r.arc(u[0],u[1],.1*n,0,Math.PI),r.fill(),c(o,[[.22,-.645],[.44,-.645]],.03);for(let h=0;h<5;h++)on(r,u[0]+(h-2)*.028*n,u[1]-.01*n,(.16-Math.abs(h-2)*.025)*n,.05*n,-Math.PI/2+(h-2)*.17)}else{Ot(r,u[0],u[1],.075*n);for(let h=0;h<12;h++){let d=h/12*nn;on(r,u[0]+Math.cos(d)*.085*n,u[1]+Math.sin(d)*.085*n,.05*n,.03*n,d)}Oi(l,u[0],u[1],.045*n,.012*n),Ot(o,u[0],u[1],.022*n)}}var De={w:1.42,h:1.58,depth:.055,px:832,py:926};function of(i){let t=De.px,e=De.py,n=new Es(t,e),{A:s,B:r,C:o}=n,l=jt(41+i*13);if(Cx(n,t,e),i===0||i===1){ai(s,t*.08,e*.885,t*.84,e*.045,6);for(let a=0;a<14;a++)Ot(r,t*(.12+a*.0585),e*.907,t*.014);Px(n,t*(i?.42:.4),e*.885,e*.8,{item:i?"bowl":"sun"});for(let a=0;a<3;a++)ar(n,t*.785,e*(.5+a*.125),t*.125,l);if(!i)for(let a=0;a<2;a++)ar(n,t*.085,e*(.1+a*.125),t*.125,l)}else if(i===2){let a=[];for(let u=0;u<=60;u++){let h=u/60;a.push([t*(.5+.3*Math.sin(h*8.4+.5)*(1-.15*h)),e*(.9-.64*h)])}is(s,a,t*.135);for(let u=2;u<58;u+=2){let h=a[u],d=a[u+1],g=d[0]-h[0],m=d[1]-h[1],y=Math.hypot(g,m),f=-m/y*t*.052,p=g/y*t*.052;ye(o,[[h[0]+f,h[1]+p],[h[0]+g/y*t*.03,h[1]+m/y*t*.03],[h[0]-f,h[1]-p]],t*.009)}let c=a[60];s.beginPath(),s.ellipse(c[0]+t*.02,c[1]-e*.02,t*.13,e*.075,-.15,0,nn),s.fill(),Ui(s,[[c[0]+t*.05,c[1]-e*.085],[c[0]+t*.24,c[1]-e*.06],[c[0]+t*.21,c[1]-e*.01],[c[0]+t*.05,c[1]]]),Ui(s,[[c[0]+t*.02,c[1]+e*.03],[c[0]+t*.19,c[1]+e*.03],[c[0]+t*.05,c[1]+e*.06]]),Ot(r,c[0]+t*.04,c[1]-e*.035,t*.03),Ot(o,c[0]+t*.045,c[1]-e*.035,t*.012);for(let u=0;u<6;u++)on(s,c[0]-t*.06,c[1]-e*.02,t*.19,t*.055,-Math.PI*(.55+u*.11));for(let u=0;u<4;u++)ar(n,t*.085+u%2*t*.7,e*(.16+Math.floor(u/2)*.58),t*.12,l);for(let u=0;u<12;u++){let h=a[8+u*4],d=u%2?1:-1;As(s,h[0]+d*t*.155,h[1],t*.045,1.2,t*.018,d>0?Math.PI:0,d)}}else{ro(n,t/2,e/2,t*.155,{rays:16,r1:t*.3}),Oi(s,t/2,e/2,t*.325,t*.03);for(let a=0;a<16;a++){let c=a/16*nn,u=t*.088,h=t/2+Math.cos(c)*t*.392,d=e/2+Math.sin(c)*t*.392;ar(n,h-u/2,d-u/2,u,l)}so(s,t*.08,e*.055,t*.84,e*.042,9,t*.012),so(s,t*.08,e*.905,t*.84,e*.042,9,t*.012)}return n}var Rs={w:1.7,h:2.5,depth:.075,px:1360,py:2e3};function af(){let i=Rs.px,t=Rs.py,e=new Es(i,t),{A:n,B:s,C:r}=e,o=jt(97),l=i/2,a=t*.43;n.lineWidth=i*.05,n.strokeRect(i*.03,i*.03,i*.94,t-i*.06);for(let c=0;c<21;c++){let u=t*(.045+c*.0455);Ot(s,i*.032,u,i*.013),Ot(s,i*.968,u,i*.013)}ro(e,l,a,i*.205,{rays:24,r1:i*.372}),Oi(n,l,a,i*.395,i*.018),Oi(n,l,a,i*.462,i*.012);for(let c=0;c<28;c++){let u=(c+.5)/28*nn;Ot(n,l+Math.cos(u)*i*.428,a+Math.sin(u)*i*.428,i*.022),Ot(r,l+Math.cos(u)*i*.428,a+Math.sin(u)*i*.428,i*.007)}for(let c of[-1,1]){let u=l+c*i*.335,h=t*.095;n.beginPath(),n.arc(u,h,i*.062,0,nn),n.fill(),n.save(),n.fillStyle="#000",Ot(n,u-c*i*.028,h-i*.014,i*.05),n.restore(),n.fillStyle="#fff";for(let d=0;d<3;d++){let g=[u-c*i*(.1+d*.065),h+i*(d%2?.03:-.015)];for(let m=0;m<4;m++)on(n,g[0],g[1],i*.026,i*.014,m*Math.PI/2)}}for(let c of[-1,1]){let u=[];for(let d=0;d<=40;d++){let g=d/40;u.push([l+c*i*(.42-.34*g),t*(.815+.032*Math.sin(g*11))])}is(n,u,i*.055);for(let d=1;d<38;d+=2){let g=u[d];ye(r,[[g[0],g[1]-i*.02],[g[0]-c*i*.012,g[1]],[g[0],g[1]+i*.02]],i*.005)}let h=u[40];n.beginPath(),n.ellipse(h[0]+c*i*.005,h[1]-t*.012,i*.052,i*.042,0,0,nn),n.fill(),Ot(s,h[0],h[1]-t*.018,i*.014),Ot(r,h[0],h[1]-t*.018,i*.006);for(let d=0;d<5;d++)on(n,h[0]+c*i*.03,h[1]-t*.014,i*.075,i*.022,(c>0?0:Math.PI)-c*(.25+d*.3))}for(let c=0;c<8;c++)ar(e,i*(.085+c*.1055),t*.715,i*.09,o);so(n,i*.085,t*.875,i*.83,t*.042,12,i*.011),ai(n,i*.085,t*.93,i*.83,t*.022,6);for(let c=0;c<24;c++)Ot(r,i*(.105+c*.0343),t*.941,i*.006);return e}function lr(i,t,e,n){let s=new Es(i,t),{A:r,B:o}=s,l=jt(e),a=t*.74,c=Math.floor((i/2-(n?t*.95:0))/(a*1.13));ai(r,0,t*.02,i,t*.065,3),ai(r,0,t*.915,i,t*.065,3);for(let u of[-1,1])for(let h=0;h<c;h++){let d=i/2+u*((n?t*.95:0)+a*1.13*(h+.5));ar(s,d-a/2,t/2-a/2,a,l)}n&&ro(s,i/2,t/2,t*.24,{rays:16,r1:t*.43});for(let u=0;u<Math.floor(i/(t*.11));u++)Ot(o,(u+.5)*t*.11,t*.052,t*.022),Ot(o,(u+.5)*t*.11,t*.948,t*.022);return s}var Ix="uniform sampler2D tM; void main(){ float m=texture(tM,v).r; gl_FragColor=m<.5?vec4(v,0.,1.):vec4(-9.,-9.,0.,1.); }",Lx="uniform sampler2D tJ; uniform vec2 st,asp; void main(){ vec4 b=texture(tJ,v); float bd=b.x<-1.?1e9:dot((b.xy-v)*asp,(b.xy-v)*asp); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec4 c=textureLod(tJ,v+vec2(x,y)*st,0.); if(c.x<-1.) continue; vec2 d=(c.xy-v)*asp; float q=dot(d,d); if(q<bd){bd=q;b=c;} } gl_FragColor=b; }";function rf(i,t,e){let n=new _i(i.canvas);n.generateMipmaps=!1,n.minFilter=_e;let s={type:yn,minFilter:he,magFilter:he},r=Re(t,e,s),o=Re(t,e,s),l=[];for(let h=Math.pow(2,Math.ceil(Math.log2(Math.max(t,e)/2)));h>=1;h/=2)l.push(h);let a=ts(Ix,{tM:{value:n}}),c=ts(Lx,{tJ:{value:null},st:{value:new zt},asp:{value:new zt(t,e)}}),u=l.length%2?o:r;return qn(()=>{a.run(r);let h=r,d=o;for(let g of l)c.u.tJ.value=h.texture,c.u.st.value.set(g/t,g/e),c.run(d),[h,d]=[d,h];d.dispose(),n.dispose()}),u}function Bi(i,t,e,n={}){let{w:s,h:r}=i,o=t[0]/s,l=rf(i.A,s,r),a=rf(i.B,s,r),c=new _i(i.C.canvas);c.generateMipmaps=!0,c.minFilter=un;let u=jr(s,r,fn+`
    uniform sampler2D fA,fB,tC; uniform vec2 asp,rr_; uniform float seed,ero; uniform vec2 rep;
    float dst(sampler2D t, vec2 q){ vec4 c=texture(t,q); return c.x<-1.?0.:length((c.xy-q)*asp); }
    float bev(float x){ x=clamp(x,0.,1.); return sqrt(1.-(1.-x)*(1.-x)); }
    float H(vec2 q){ float a=bev(dst(fA,q)/rr_.x), b=bev(dst(fB,q)/rr_.y); return .10+.56*a*(.86+.14*a)+.30*b; }
    void main(){
      vec2 e=1./asp; float h=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) h+=H(v+vec2(x,y)*e*1.1); h/=9.;
      h-=.24*smoothstep(.15,.8,textureLod(tC,v,1.2).r);
      vec2 u=v*rep;
      // \uC138\uC6D4: \uB5A8\uC5B4\uC838 \uB098\uAC04 \uC790\uB9AC, \uBB3C\uC5D0 \uC53B\uAE34 \uC790\uB9AC, \uAE08
      float lo=fbm(u,vec2(3.),4,seed), md=fbm(u,vec2(9.),4,seed+5.), hi=fbm(u,vec2(48.),3,seed+9.);
      float cap=.66+ero*(.55*lo+.20*md)+.30; h=min(h,cap+.05*md)-.0*hi;
      float worn=smoothstep(.12,.42,lo*ero+.10*md); h=mix(h,.16+.34*h+.07*md,worn*.75);
      vec3 c=worley(u+.05*vec2(md,lo),vec2(3.),seed+3.); h-=.20*(1.-smoothstep(0.,.022,c.y-c.x))*smoothstep(.02,.25,fbm(u,vec2(2.),3,seed+21.));
      h+=.045*md+.022*hi;
      gl_FragColor=vec4(clamp(h,0.,1.),clamp(.55+.45*(h-.15)*2.2+.1*md,0.,1.),0.,1.);
    }`,{fA:{value:l.texture},fB:{value:a.texture},tC:{value:c},asp:{value:new zt(s,r)},rr_:{value:new zt((n.ra||.022)/o,(n.rb||.012)/o)},seed:{value:n.seed||1},ero:{value:n.ero??1},rep:{value:new zt(Math.max(1,Math.round(t[0]/1.4)),Math.max(1,Math.round(t[1]/1.4)))}},e/(2*o),{wrap:$e});return qn(()=>{l.dispose(),a.dispose(),c.dispose(),i.each(h=>{h.canvas.width=h.canvas.height=1})}),u}var pn=ke.half,li=ke.bay,lf=.54;function Nx(i){let t=new Ft,e=new Ft,n=jt(i);for(let s of[-1,1]){let r=s>0?"X":"x",o=-s,l=(c,u,h,d,g,m,y={})=>{let f=d;for(;f>g+.02;){let p=n.r(...m);f-p<g+m[0]*.5&&(p=f-g);let x=y.depth||.32,M=n.r(-.014,.014)+(y.push||0);(y.to||t).block([s*(h+x/2+M),(c+u)/2,f-p/2],[x,u-c-.014,p-.016],{rnd:n,skip:r+(y.skip||""),front:o,aoK:y.aoK||22,r:.028,res:y.res||.16,bump:.013,chip:.07,breakage:.35,moss:y.moss||0,rot:ze(0,0,0,n.r(-.006,.006),n.r(-.008,.008),n.r(-.008,.008))}),f-=p}};l(0,.56,pn-.1,-.52,-li+0,[.55,.95],{skip:"y",moss:.06}),l(0,.56,pn-.32,.02,-.52,[.54,.54],{skip:"y",moss:.04,depth:.5,to:e});{let c=.56;for(;c<2.19;){let u=Math.min(2.2-c,n.r(.27,.42)),h=2.2-(c+u)<.2?2.2-c:u;l(c,c+h,pn-.26,-.03,-.46,[.43,.43],{depth:.4,to:e}),c+=h}}l(2.2,2.5,pn-.345,.04,-.53,[.57,.57],{depth:.5,to:e}),l(2.2,2.5,pn-.19,-.53,-li+.04,[.5,.9],{depth:.4,aoK:7}),[1.64,1.42,1.2,.97,.74].forEach((c,u)=>{let h=2.5+.3*u;l(h,h+.3,c,-.48,-li,[.45,.85],{depth:.5,aoK:4.5,skip:"Y",res:.18}),l(h,h+.3,c-.1,0,-.48,[.48,.48],{depth:.5,aoK:4.5,skip:"Y",res:.18,to:e})}),e.grid(1,2,(c,u)=>[s*(pn-.225),.5+u*1.75,-.09-c*.31],{aux:()=>[.04,.5,0,0],flip:s>0}),e.grid(1,2,(c,u)=>[s*(pn-.225+c*.32),.5+u*1.75,-.09],{aux:()=>[.04,.5,0,0],flip:s<0}),t.grid(1,2,(c,u)=>[s*(pn+.03),.3+u*2.3,-.3-c*1.9],{aux:()=>[.05,.5,0,0],flip:s>0})}{let s=0;for(;s>-li+.02;){let r=Math.min(s+li,n.r(.5,.8));t.block([0,4.12,s-r/2],[1.7,.24,r-.02],{rnd:n,skip:"Y",front:-2,aoK:9,r:.03,res:.2}),s-=r}}{let s=0;for(;s>-li+.02;){let r=n.r(.52,.86);s-r<-li+.35&&(r=s+li);let o=-1.74;for(;o<1.72;){let l=n.r(.62,1.15);o+l>1.25&&(l=1.74-o),t.block([o+l/2,-.08+n.r(-.012,.008),s-r/2],[l-.022,.16,r-.022],{rnd:n,skip:"y",front:2,aoK:26,r:.022,res:.17,bump:.012,chip:.06,breakage:.5,moss:Math.abs(o+l/2)>1?.05:-.02,rot:ze(0,0,0,n.r(-.008,.008),0,n.r(-.008,.008))}),o+=l}s-=r}}return t.grid(1,1,(s,r)=>[-1.9+s*3.8,-.11,-r*li],{aux:()=>[.05,.5,.1,0]}),[t.build(),e.build()]}function Dx(){let i=new Ft,t=(e,n,s,r,o,l)=>i.block([(e+n)/2,(s+r)/2,(o+l)/2],[Math.abs(n-e),r-s,Math.abs(l-o)],{res:.2,r:.01,bump:0,chip:0,breakage:0,rnd:jt(1)});for(let e of[-1,1])t(e*(pn-.26),e*(pn+.1),.5,2.2,-.03,-.46),t(e*(pn-.345),e*(pn+.1),2.2,2.5,.04,-.53),[1.64,1.42,1.2,.97,.74].forEach((n,s)=>t(e*(n-.1),e*(n+.3),2.5+.3*s,2.8+.3*s,0,-.48));return i.build()}function cf(i,t){let e=new Ue;i.add(e);let n=new Ue;i.add(n);let s=bn(-.17,.1,1,0,!0),r=bn(-.02,.35,1,0,!0),o=bn(-.1,.2,1,0,!0),l=[1,2,3].map(N=>Nx(N*17)),a=Dx(),c=[0,1,2,3].map(N=>Bi(of(N),[De.w,De.h],De.depth,{seed:3+N*5,ero:1})),u=Yn(De.w,De.h,48,52),h=[],d={},g=(N,I,k)=>d[N+"|"+I+k]||(d[N+"|"+I+k]=Xn(c[N],[De.w,De.h],De.depth,k?-.06:-.2,k?.3:.08,{clip:!0,pig:.85,uv:I<0?[0,0,1,1]:[1,0,-1,1]})),m=[[0,1],[2,0],[1,3],[0,2],[3,1],[1,0],[2,3],[0,1],[1,2],[3,0],[0,1],[2,3],[1,0]],y=new En(a,s,13);for(let N=0;N<13;N++){let I=ke.bay0-li*N,k=N<2?1:0,[X,V]=[l[N%3][0],l[N<5?N%3:0][1]].map(R=>new Nt(R,N===0?r:N<3?o:s));X.position.z=V.position.z=I,e.add(X,V);let b=[X];h.push({z:I,own:b,rib:V});for(let R of[-1,1]){let C=new Nt(u,g(m[N][R<0?0:1],R,k));C.position.set(R*(pn+.012),.58+De.h/2+.02,I-.48-De.w/2-.03),C.rotation.y=-R*Math.PI/2,e.add(C),b.push(C)}y.setMatrixAt(N,ze(0,0,I))}let f=new Ue;f.add(y),y.visible=!1,e.add(f),t.caster(y,{zone:"c"});let p=ws.map((N,I)=>t.add({group:e,p:[N.side*(pn-.26-.235),1.86,N.z-0],axis:[-N.side,0],cue:N.at,power:1,sway:.08,seed:I*2.3+1}));{let N=bn(-.17,.1,1,0),I=new Nt(l[0][1],N),k=new Nt(a,N);I.position.z=k.position.z=lf,k.visible=!1,n.add(I,k),t.caster(k,{zone:"c"})}let x=new Ft,M=jt(71),_=new Ft,w=(N,I,k,X,V,b,R={})=>x.block([(N+I)/2,(k+X)/2,(V+b)/2],[I-N-.014,X-k-.014,b-V],{rnd:M,front:3,aoK:8,r:.03,res:.13,bump:.012,chip:.07,breakage:.4,skip:"z",...R});for(let N of[-1,1]){let I=0;for(let k of[.62,.66,.6,.67]){let X=N*.87,V=N*1.25;w(Math.min(X,V),Math.max(X,V),I,I+k,-.92,.22),I+=k}I=0;for(let k of[.5,.45,.55,.5,.5,.55,.6]){let X=N*1.25,V=N*2;w(Math.min(X,V),Math.max(X,V),I,I+k,-.3,M.r(-.02,.02)),I+=k}}w(-1.3,1.3,2.55,3.02,-.92,.24,{breakage:1,breakSize:1.2});{let N=3.02;for(let I of[.5,.5]){let k=-2;for(;k<2;){let X=Math.min(2-k,M.r(.6,1));w(k,k+X,N,N+I,-.3,M.r(-.02,.02)),k+=X}N+=I}}x.block([0,-.09,-.35],[2.4,.18,1.16],{rnd:M,front:2,aoK:12,r:.03,res:.16,skip:"y"});let S=bn(-.16,.06,0,0),v=new Nt(x.build(),S);n.add(v),t.caster(v,{zone:"ch"});let T=Bi(lr(1600,250,21,!0),[2.4,.375],.035,{seed:9,ra:.012,rb:.007,ero:.8}),z=new Nt(Yn(2.4,.375,150,22),Xn(T,[2.4,.375],.035,-.18,.05,{pig:.9}));z.position.set(0,2.785,.243),n.add(z);let F=Bi(af(),[Rs.w,Rs.h],Rs.depth,{seed:31,ra:.02,rb:.012,ero:.75}),G=[],q=Yn(.848,2.5,60,160);for(let N of[-1,1]){let I=new Ue;I.position.set(N*.862,0,-.1),n.add(I);let k=new Nt(q,Xn(F,[.848,2.5],Rs.depth,-.24,.03,{uv:N<0?[0,0,.5,1]:[.5,0,.5,1],tint:1.06,pig:.9}));k.position.set(-N*.428,1.262,0),I.add(k);let X=new Ft;X.block([-N*.428,1.262,-.115],[.846,2.5,.22],{rnd:M,res:.2,r:.014,bump:.008,chip:.03,breakage:0,skip:"Z"});let V=new Nt(X.build(),S);I.add(V),t.caster(V,{zone:"ch"}),G.push({hinge:I,s:N})}{let N=new Ft,I=new Ft;for(let V of[-1,1])N.block([V*1.27,.07,.43],[.42,.14,.42],{rnd:M,res:.1,r:.02,front:2,aoK:3,skip:"y",breakage:.8}),N.block([V*1.27,.4,.43],[.31,.54,.31],{rnd:M,res:.1,r:.022,skip:"yY",breakage:.7,ground:.25}),N.block([V*1.27,.725,.43],[.38,.11,.38],{rnd:M,res:.1,r:.02,breakage:.8}),I.lathe([[0,0],[.11,0],[.115,.02],[.07,.05],[.08,.075],[.155,.12],[.195,.185],[.2,.195],[.186,.198],[.165,.16],[0,.145]],{seg:28,sub:2,rough:.006,c:[V*1.27,.78,.43]});let k=new Nt(N.build(),S),X=new Nt(I.build(),eo({color:[.22,.135,.06],rough:.42,metal:.85,side:Ne}));n.add(k,X),t.caster(k,{zone:"ch"}),t.caster(X,{zone:"ch"});for(let V of[-1,1])t.add({group:n,p:[V*1.27,.93,.43],axis:[0,1],cue:yl[V<0?0:1],power:1,scale:1.15,bowl:!0,prio:!0,seed:31+V*4})}{let N=new Ft,I=jt(404),k=(b,R,C,P,U,O,D=.85)=>{let H=b()*90,J=[],Q=22,Z=b();for(let et=0;et<=Q;et++){let at=et/Q,ot=Math.min(1,at*4);J.push([R+me(H,at*P*2.6,1,3)*.15*ot,2.58-at*P,C+me(H,at*P*2.6,7,3)*.34*ot])}N.tube(J,et=>U*(1-.72*et),{seg:5,rough:.28,seed:H,tone:Z,flex:et=>D*et*et});for(let et=0;et<O;et++){let at=5+Math.floor(b()*13),ot=J[at],Et=b()*6.283,Rt=b.r(.08,.28),St=[];for(let Xt=0;Xt<=6;Xt++){let de=Xt/6;St.push([ot[0]+Math.cos(Et)*.1*Rt*4*de*(1-.4*de),ot[1]-Rt*de*(.35+.65*de),ot[2]+Math.sin(Et)*.14*Rt*4*de*(1-.4*de)])}let Zt=at/Q;N.tube(St,Xt=>U*.42*(1-.7*Xt),{seg:4,tone:Z,flex:Xt=>D*(Zt+Xt*.12)**2})}};for(let b=0;b<9;b++)for(let R of[-1,1]){let C=ke.bay0-li*b,P=b<2?6:b<5?4:3,U=I.r(.8,1.7);for(let O=0;O<P;O++){let D=C-Math.min(1.94,Math.max(.56,U+I.r(-.3,.3))),H=R*(pn-I.r(.14,.32)),J=.25+1.25*Math.pow(I(),1.3),Q=.0035+.01*Math.pow(I(),2);k(I,H,D,J,Q,3)}}let X=jt(808);for(let b=0;b<5;b++)for(let R of[1,-1])b===0&&R>0||b===4&&R<0||k(X,ws[b].side*(pn-X.r(.24,.29)),ws[b].z+R*X.r(.4,.48),X.r(1.15,1.5),X.r(.01,.014),5,1.4);let V=new Nt(N.build(),Ss(-.06,{color:[.15,.115,.075],clip:!0}));e.add(V),t.caster(V,{zone:"c",flex:!0})}return{group:e,door:n,leaves:G,arts:c,set(N){e.position.z=N.corridorZ;for(let I of h){let k=I.z+N.corridorZ,X=k>N.doorZ-.2;for(let V of I.own)V.visible=X;I.rib.visible=k>=N.doorZ+lf}for(let I of p)I.cue>7.5&&(I.obj.visible=N.t>=I.cue);n.position.z=N.doorZ;for(let I of G)I.hinge.rotation.y=-I.s*N.open*1.42}}}var{x:Sh,z:ss,R:Cs,floor:Se}=ke.hall,Te=Math.PI/180,Ve=(i,t,e)=>[Sh+t*Math.sin(i*Te),e,ss+t*Math.cos(i*Te)],hf=60,_h=240,zn=new K(Math.sin(hf*Te)*.27,1,Math.cos(hf*Te)*.27).normalize(),Fx=1.45,Tl=[.8,.65,.48],uf=(i,t=0)=>(e,n,s)=>{let r=e/i,o=i-s;return[Sh+o*Math.sin(r),t+n,ss+o*Math.cos(r)]},Ux=(i,t=0)=>(e,n,s)=>{let r=e/i,o=i+s;return[Sh+o*Math.sin(r),t+n,ss+o*Math.cos(r)]},yh=i=>(i%360+540)%360-180;function Mh(i,t,e,n,s){let r=jt(n);i.block([0,.11,0],[e*2.7,.24,e*2.7],{rnd:r,res:.3,r:.04,skip:"y",front:2,aoK:3});let o=[[e*1.28,.22],[e*1.34,.3],[e*1.26,.4],[e*1.06,.44]];i.lathe(o,{seg:28,rough:.02,seed:n*3,sub:2,aux:()=>[.9,.4,.05,0]});let l=.44,a=s?t*s:t-.5,c=0;for(;l<a-.05;){let u=Math.min(a-l,r.r(.62,.95));a-l-u<.3&&(u=a-l);let h=r()*.05,d=r.r(-.014,.014),g=r.r(-.014,.014),m=s&&l+u>=a-.01,y=.03,f=r(),p=v=>e*(1-.1*(v/t)),x=[[p(l)-.05,l],[p(l)-y*.5,l+.012],[p(l),l+y+.01]],M=Math.max(2,Math.round(u/.16));for(let v=1;v<M;v++)x.push([p(l+u*v/M),l+u*v/M]);x.push([p(l+u),l+u-y-.01],[p(l+u)-y*.5,l+u-.012],[p(l+u)-.05,l+u]),m&&x.push([p(l+u)*.55,l+u+.03],[0,l+u+.05]);let _=l,w=l+u,S=[r.r(-.5,.5),r.r(-.5,.5)];i.lathe(x,{seg:40,flute:[16,.055],rough:.022,seed:n*7+c,post:(v,T,z)=>{if(m){let q=w-.42+S[0]*v+S[1]*z+me(v*4+n,1,z*4,3)*.5;T>q&&(T=q)}let F=Math.cos(h),G=Math.sin(h);return[v*F-z*G+d,T,v*G+z*F+g]},aux:(v,T,z)=>[Math.min(1,.22+Math.min(Math.abs(z[1]-_),m?9:Math.abs(z[1]-w))*22),f,.02,m&&z[1]>w-.6?.5:0]}),l+=u,c++}s||(i.lathe([[e*.93,t-.5],[e*1.02,t-.46],[e*.95,t-.42],[e*1,t-.36],[e*1.34,t-.16]],{seg:32,sub:2,rough:.015,seed:n*5}),i.block([0,t-.08,0],[e*2.8,.17,e*2.8],{rnd:r,res:.3,r:.03,front:2,aoK:2}))}function df(i,t,e,n){let s=new Ue;i.add(s);let r=bn(-.13,.22,.75,Se),o=[],l=(b,R={})=>{let C=new Nt(b.build(),R.mat||r);return s.add(C),R.cast&&t.caster(C,{zone:"h"}),R.sun&&o.push(C),C},a=jt(303),c=Cs*Te,u=1.88,h=u*De.h/De.w,d=.94,g=uf(Cs,Se),m=Yn(u,h,44,48),y=[];for(let b=30;b<360;b+=30)Math.abs(yh(b-_h))>24&&y.push(b);let f=(b,R)=>[-360,0,360].map(C=>[(b+C)*c-R,(b+C)*c+R]),p=(b,R,C)=>{let P=[[R,C]];for(let[U,O]of b)P=P.flatMap(([D,H])=>O<=D||U>=H?[[D,H]]:[[D,Math.min(H,U)],[Math.max(D,O),H]].filter(([J,Q])=>Q-J>.06));return P},x=[...f(_h,3.1),...y.flatMap(b=>f(b,u/2+.13))],M=f(0,1.25);for(let b=0;b<6;b++){let R=new Ft,C=(-30+b*60)*c,P=C+60*c,U={rnd:a,h:[.4,.62],w:[.7,1.45],res:.3,b:.042,D:.2,push:.04,breakage:.38};R.bricks(C,P,0,.8,(O,D,H)=>g(O,D,H+.07),{...U,h:[.38,.42],w:[.9,1.5],moss:.04});for(let[O,D]of p(x,C,P))R.bricks(O,D,.8,3.93,g,{...U,w:[.45,1.1]});for(let O of y)if(O*c>=C-1e-6&&O*c<P-1e-6||(O-360)*c>=C-1e-6&&(O-360)*c<P-1e-6){let D=O*c>P-1e-6?(O-360)*c:O*c,H=u/2,J=(Z,et,at,ot,Et=.06)=>R.face(Z+.006,et-.006,at+.006,ot-.006,(Rt,St,Zt)=>g(Rt,St,Zt+Et),{rnd:a,b:.026,D:.16,res:.2,push:.012,breakage:.5});J(D-H-.13,D+H+.13,.8,d),J(D-H-.13,D+.2,d+h,d+h+.17,.09),J(D+.2,D+H+.13,d+h,d+h+.17,.08);for(let Z of[-1,1])for(let et=0;et<4;et++)J(D+Z*(H+.065)-.065,D+Z*(H+.065)+.065,d+h*et/4,d+h*(et+1)/4);R.bricks(D-H-.13,D+H+.13,d+h+.17,3.93,g,{...U,h:[.36,.5],w:[.6,1.1]});let Q=new Nt(m,Xn(n[(O/30+1)%4],[u,h],De.depth*1.5,-.14,.1,{floorY:Se,pig:.9}));Q.position.set(...Ve(O,Cs+.035,Se+d+h/2)),Q.rotation.y=O*Te+Math.PI,s.add(Q)}for(let[O,D]of p(M,C,P))R.bricks(O,D,4.17,7.3,g,{...U,h:[.46,.66],w:[.85,1.5]});{let O=C;for(;O<P-.02;){let D=Math.min(P-O,a.r(.75,1.25));P-O-D<.4&&(D=P-O);let H=yh((O+D/2)/c);Math.abs(H)>11&&R.face(O+.007,O+D-.007,3.93,4.17,(J,Q,Z)=>g(J,Q,Z+.13),{rnd:a,b:.03,D:.26,res:.22,push:.012,breakage:.55}),O+=D}}l(R)}{let b=new Ft;for(let U of[-1,1])for(let O=0;O<3;O+=.6)b.block([U*1.06,O+.3,ss+Cs+.06],[.38,.585,.5],{rnd:a,res:.2,front:-3,aoK:5});b.block([0,2.78,ss+Cs+.03],[2.6,.46,.55],{rnd:a,res:.22,front:-3,aoK:5,breakage:1});let R=_h*c,C=3.05,P=R-C-.1;for(;P<R+C;){let U=Math.min(a.r(.7,1.2),R+C+.1-P);for(let[O,D]of[[.58,.8]])b.face(P+.008,P+U-.008,O,D,(H,J,Q)=>g(H,J,Q+.14),{rnd:a,b:.03,D:.22,res:.2});P+=U}for(let U of[-1,1])for(let O=.8;O<3.9;O+=.52)b.face(R+U*C-.13,R+U*C+.13,O+.008,Math.min(O+.52,3.93)-.008,(D,H,J)=>g(D,H,J+.08),{rnd:a,b:.03,D:.2,res:.2});l(b)}{let b=new Ft;b.grid(72,1,(R,C)=>uf(Cs+.16,Se)(R*2*Math.PI*(Cs+.16),C*7.3,0),{aux:()=>[.03,.5,0,0]}),b.idx=b.idx.filter((R,C)=>{let P=Math.floor(C/6)%72;return P>2&&P<69}),l(b,{mat:bn(-.3,.2,0,Se,!1,{side:Ne})})}{let b=new Ft,R=jt(911),C=[2.62,3.35,4.15,5,5.95,6.95,8.15];for(let P=0;P<C.length-1;P++){let U=C[P],O=C[P+1],D=Math.round((U+O)*Math.PI/a.r(.95,1.25));for(let H=0;H<D;H++){let J=(H+P*.37)/D*360,Q=(H+1+P*.37)/D*360,Z=(U+O)/2,et=Z*Te,at=a()<.02;b.face(J*et+.012,Q*et-.012,U+.012,O-.012,(ot,Et,Rt)=>Ve(ot/et,Et,Se+Rt-(at?.055:0)),{rnd:at?R:a,b:.028,D:at?.05:.11,res:.28,push:.022,moss:at?.16:.02})}}b.grid(48,1,(P,U)=>Ve(P*360,2.4+U*6,Se-.09),{aux:()=>[.06,.5,.15,0]}),l(b)}{let b=new Ft;[[2.66,.22],[2.08,.44],[1.52,.66]].forEach(([C,P],U)=>{let O=[18,14,10][U],D=[2,1.45,0][U];for(let H=0;H<O;H++){let J=(H+U*.3)/O*360,Q=J+360/O,Z=C*Te;b.face(J*Z+.01,Q*Z-.01,P-.215,P-.055,Ux(C,Se),{rnd:a,b:.03,D:.12,res:.22,push:.012});let et=(C+D)/2*Te;b.face(J*et+.01,Q*et-.01,D,C+.025,(at,ot,Et)=>Ve(at/et,ot,Se+P+Et),{rnd:a,b:.03,D:.12,res:.24,push:.008})}}),l(b,{sun:!0,cast:!0,mat:bn(-.13,.22,.75,Se,!1,{tone:Tl})})}let _={},w=(b,R,C)=>_[b]||(_[b]=(()=>{let P=new Ft;return Mh(P,R,.4,b.length*7+(C?C*50:1)+b.charCodeAt(0),C),P.build()})()),S=6.1,v={225:.17,255:.13,105:.62,165:.42,15:.27};for(let b=15;b<360;b+=30){let R=v[b],C=R?w("b"+b,S,R):w(b%60===15?"a":"cc",S),P=new Nt(C,r);P.position.set(...Ve(b,6.2,Se)),P.rotation.y=b*Te,P.updateMatrix(),s.add(P),t.caster(P,{zone:"h"}),o.push(P)}{let b=new Ft;for(let R=0;R<360;R+=15){let C=yh(R+7.5);if(R+7.5>218&&R+7.5<262||R+7.5>158&&R+7.5<172||R+7.5>98&&R+7.5<112||R<45||R>=345)continue;let P=R*6.2*Te,U=(R+15)*6.2*Te,O=Se+S;b.block([(P+U)/2,O+.3,0],[U-P-.02,.6,.72],{rnd:a,res:.3,r:.035,front:-2,aoK:1.2,map:(D,H,J)=>Ve(D/6.2/Te,6.2+J,H)})}for(let R=0;R<2;R++){let C=5.9+R*1.05,P=C+1.05,U=26;for(let O=0;O<U;O++){let D=(O+R*.5)/U*360,H=(C+P)/2*Te;a()<.06||b.face(D*H+.012,(D+360/U)*H-.012,C+.01,P-.01,(J,Q,Z)=>Ve(J/H,Q,Se+S+.66-Z),{rnd:a,b:.035,D:.2,res:.35,push:.03})}}l(b,{cast:!0})}{let b=new Ft,R=Se+S+.62,C=10,P=(Z,et)=>{let at=(Z[1]-ue[1])/zn.y,ot=Z[0]-ue[0]-zn.x*at,Et=Z[2]-ue[2]-zn.z*at;return Math.hypot(ot,Et)<et},U=Z=>{let et=Z/C*1.3;return[6.15*Math.cos(et)+0,R+4.9*Math.sin(et)]};for(let Z=0;Z<C;Z++){let[et,at]=U(Z),[ot,Et]=U(Z+1),Rt=Math.max(7,Math.round(et*6.283/a.r(.95,1.2)));for(let St=0;St<Rt;St++){let Zt=(St+Z%2*.5)/Rt*360,Xt=Zt+360/Rt,de=Ve((Zt+Xt)/2,(et+ot)/2,(at+Et)/2);if(P(de,1.62+a()*.35))continue;let le=P(de,2.5),Ut=le?a.r(0,.12):0;b.block([0,0,0],[1,1,1].map((se,ve)=>[(Xt-Zt)*Te*et-.02,Et-at+.06,.55][ve]),{rnd:a,res:.3,r:.045,chip:.09,skip:"Z",front:-3,aoK:3.2,breakage:le?1:.3,breakSize:le?2:1,rot:ze(0,0,0,le?a.r(-.08,.08):0,0,le?a.r(-.08,.08):0),map:(se,ve,Ke)=>Ve((Zt+Xt)/2+se/et/Te,(et+ot)/2+.22+Ke,(at+Et)/2+ve-Ut)})}}l(b,{sun:!1});let O=new Ft;O.grid(48,14,(Z,et)=>{let[at,ot]=U(et*C);return Ve(Z*360,at+.62,ot+.25)},{aux:()=>[.02,.5,0,0]});let D=O.build(),H=Array.from(D.index.array),J=D.attributes.position.array,Q=[];for(let Z=0;Z<H.length;Z+=3){let et=[0,1,2].map(at=>(J[H[Z]*3+at]+J[H[Z+1]*3+at]+J[H[Z+2]*3+at])/3);P(et,1.9)||Q.push(H[Z],H[Z+1],H[Z+2])}D.setIndex(Q),s.add(new Nt(D,bn(-.3,.2,0,Se,!1,{side:Ne})))}{let b=new Ft,R=6.78,C=8,P=20,U=9.5,O=2.75,D=-Se/(P+1);for(let H of[-1,1]){for(let Q=0;Q<P;Q++){let Z=H*(U+Q*O),et=-D*(Q+1),at=(R+C)/2;b.block([0,0,0],[O*Te*at+.05,.42,C-R],{rnd:a,res:.3,r:.03,skip:"yZ",front:2,aoK:5,breakage:.5,breakSize:1.6,map:(ot,Et,Rt)=>Ve(Z+H*O/2+ot/at/Te,at+Rt,et-.21+Et)})}let J=(Q,Z,et)=>Ve(H*Q/R/Te,R+.05-et,Se+Z);b.bricks(U*R*Te,(U+P*O)*R*Te,0,4.2,J,{rnd:a,h:[.38,.5],w:[.6,1],res:.28,b:.03,D:.14,skip:(Q,Z,et,at)=>Z+at*.5>-Se-D*((Q/R/Te-U)/O+1)-.1})}b.block([0,-.14,ss+7.35],[3,.28,1.95],{rnd:a,res:.3,r:.04,front:2,aoK:4,breakage:1,breakSize:2});for(let H of[-.78,.78])b.block([H,-2.25,ss+7.2],[1.3,3.95,1.3],{rnd:a,res:.4,r:.05,front:-3,aoK:3});b.bricks(-1.45,1.45,0,3.95,(H,J,Q)=>[H,Se+J,ss+6.5-Q],{rnd:a,h:[.4,.55],w:[.6,1],res:.28,b:.03,D:.14}),l(b,{cast:!1})}{let b=new Ft,R=new Ft;Mh(R,6.1,.38,77,.45);let C=R.build(),P=Ve(212,5.1,Se+.36);b.add(C,ze(P[0],P[1],P[2],1.53,2.1,0));let U=Ve(272,4.55,Se+.34),O=new Ft;Mh(O,6.1,.37,79,.26),b.add(O.build(),ze(U[0],U[1],U[2],1.5,-.5,0)),l(b,{cast:!0,sun:!0})}{let b=[],R=jt(55),C=(P,U,O,D,H)=>{for(let J=0;J<O;J++){let Q=Math.pow(R(),.7)*D,Z=R()*6.283,et=H*(.25+Math.pow(R(),2.2)),at=Ve(P,U,0);b.push([at[0]+Math.cos(Z)*Q,Se+et*.35+Math.max(0,1-Q/D)*H*.35,at[2]+Math.sin(Z)*Q,et])}};C(225,6.3,34,1.3,.42),C(256,6.2,34,1.3,.42),C(165,6,22,1.2,.4),C(105,6.1,18,1.1,.35),C(15,6.1,30,1.3,.42),C(240,4.6,16,1.4,.24),C(60,3.6,16,2,.16),C(300,4.2,16,2,.2),C(20,4.5,14,2,.16);for(let P=0;P<120;P++){let U=R()*360,O=2.9+R()*4,D=Ve(U,O,0),H=.03+.09*R()*R();b.push([D[0],Se+H*.3,D[2],H])}e(s,b,r,t,"h",11)}let T=Ss(-.02,{color:[.15,.12,.085]});{let b=new Ft,R=jt(81),C=9;for(let U=0;U<30;U++){let O=R()*6.283,D=(R.r(5.3,6.9)-ue[1])/zn.y,H=1.45+R()*.45,J=[ue[0]+zn.x*D+Math.cos(O)*H,ue[1]+zn.y*D,ue[2]+zn.z*D+Math.sin(O)*H],Q=R.r(.8,3.6),Z=14,et=[];for(let at=0;at<=Z;at++){let ot=at/Z;et.push([J[0]+me(U*3.1,ot*2.2,1,2)*.55*ot-Math.cos(O)*.5*(1-ot)*-1*(ot<.15?1-ot/.15:0),J[1]+.5-ot*(Q+.5),J[2]+me(U*3.1,ot*2.2,9,2)*.55*ot])}b.tube(et,at=>(.03*R.r(.4,1)+.004)*(1-at*.75),{seg:5,tone:U/30,flex:at=>at*at*.9})}let P=new Nt(b.build(),T);s.add(P)}[195,135,285,315,75,345].forEach((b,R)=>{let C=Ve(b,5.56,Se+2.55),P=[-Math.sin(b*Te),-Math.cos(b*Te)];t.add({group:s,p:C,axis:P,cue:Ml[R],power:1.5,scale:1.25,seed:50+R*3.3})});let z=new Ft;z.lathe([[0,0],[.1,0],[.11,.03],[.06,.07],[.07,.1],[.17,.16],[.215,.25],[.2,.255],[.15,.18],[0,.15]],{seg:24,sub:2,rough:.012});let F=z.build(),G={225:Se+S*.17-.24,255:Se+S*.13-.22};[225,255].forEach((b,R)=>{let C=Ve(b,6.05,G[b]),P=new Nt(F,r);P.position.set(...C),P.scale.setScalar(.9),s.add(P),t.add({group:s,p:[C[0],C[1]+.2,C[2]],axis:[-Math.sin(b*Te),-Math.cos(b*Te)],cue:Sl[R],power:1.9,scale:.85,bowl:!0,seed:80+R*5})});let q=new Xe(1024,1024,Oe);q.compareFunction=si,q.minFilter=q.magFilter=_e;let N=new Le(1024,1024,{depthTexture:q}),I=new Ki(-2.2,2.2,2.2,-2.2,.5,14),k=new K(...ue);I.position.copy(k).addScaledVector(zn,8),I.up.set(0,0,1),I.lookAt(k),I.updateMatrixWorld(!0),I.updateProjectionMatrix();let X=new Yt().makeScale(.5,.5,.5).setPosition(.5,.5,.5).multiply(I.projectionMatrix).multiply(I.matrixWorldInverse);return{group:s,casters:o,mat:r,bark:T,sun:{tex:q,mat:X},bakeSun(){let b=new je,R=to();s.updateMatrixWorld(!0);for(let C of o){let P=new Nt(C.geometry,R);P.matrixAutoUpdate=!1,P.matrix.copy(C.matrixWorld),P.matrixWorld.copy(C.matrixWorld),P.frustumCulled=!1,b.add(P)}b.matrixWorldAutoUpdate=!1,pe.gl.setRenderTarget(N),pe.gl.clear(!0,!0,!1),pe.gl.render(b,I)},gobo(){let b=new K(1,0,0).addScaledVector(zn,-zn.x).normalize(),R=new K().crossVectors(zn,b),C=1/(2*Fx/.66);return{x:[b.x*C,b.y*C,b.z*C,.5-k.dot(b)*C],y:[R.x*C,R.y*C,R.z*C,.5-k.dot(R)*C]}}}}function ff(){let i=[1,2,3,4].map(t=>Wd(t,t<3?4:3));return(t,e,n,s,r,o)=>{let l=jt(o),a=[[],[],[],[]];e.forEach((c,u)=>a[u%4].push(c)),a.forEach((c,u)=>{if(!c.length)return;let h=new En(i[u],n,c.length);c.forEach((d,g)=>h.setMatrixAt(g,ze(d[0],d[1],d[2],l.r(-.4,.4),l()*6.283,l.r(-.4,.4),d[3]*l.r(.8,1.3),d[3]*l.r(.55,.95),d[3]*l.r(.8,1.3)))),h.computeBoundingSphere(),t.add(h),r&&s.caster(h,{zone:r})})}}var pt={ink:"#21150f",red:"#8f2c1b",skin:"#9a4a2a",skin2:"#7c3520",ochre:"#cf8f2e",gold:"#e8b548",blue:"#2b7f8c",deep:"#123f4f",teal:"#3f9b8c",green:"#3e7a4a",bone:"#ead9b4",pink:"#c9674a"},Ps=Math.PI*2,zi={w:3584,h:1920,sunY:.535,W:5.84,H:3.13};function pf(){let i=zi.w,t=zi.h,e=()=>{let x=document.createElement("canvas");return x.width=i,x.height=t,x.getContext("2d")},n=e(),s=e(),r=jt(12);s.fillStyle="#000",s.fillRect(0,0,i,t);for(let x of[n,s])x.lineCap=x.lineJoin="round";let o=t/zi.H,l=n.createLinearGradient(0,0,0,t);l.addColorStop(0,"#0e3342"),l.addColorStop(.35,"#1d5f6c"),l.addColorStop(.72,"#3c8a82"),l.addColorStop(.86,"#a9783a"),l.addColorStop(1,"#6e2a19"),n.fillStyle=l,n.fillRect(0,0,i,t);let a=i/2,c=t*zi.sunY,u=(x,M,_=7,w=pt.ink)=>{n.fillStyle=x,n.beginPath(),M(n),n.fill(),_&&(n.strokeStyle=w,n.lineWidth=_,n.stroke())},h=x=>M=>{x.forEach((_,w)=>w?M.lineTo(_[0],_[1]):M.moveTo(_[0],_[1])),M.closePath()},d=(x,M,_)=>{n.strokeStyle=pt.ink,ye(n,x,M+13),n.strokeStyle=_,ye(n,x,M)},g=x=>{for(let M of[-1,1])x(M)};for(let[x,M]of[[1.5,"#1b5a68"],[1.44,"#2f8088"],[1.34,"#184c59"]])n.fillStyle=M,Ot(n,a,c,x*o);for(let x=0;x<48;x++){let M=x/48*Ps;n.fillStyle=x%2?pt.bone:pt.ochre,Ot(n,a+Math.cos(M)*1.39*o,c+Math.sin(M)*1.39*o,.022*o)}for(let x=0;x<32;x++){let M=x/32*Ps-Math.PI/2,_=x%2,w=.66*o,S=(_?1.16:1.3)*o;if(_){let v=[];for(let T=0;T<=18;T++){let z=w+(S-w)*T/18,F=M+Math.sin(T/18*10.5)*.03;v.push([a+Math.cos(F)*z,c+Math.sin(F)*z])}n.strokeStyle=pt.ink,ye(n,v,.075*o),n.strokeStyle=x%4===1?pt.red:pt.pink,ye(n,v,.05*o)}else{let T=h([[a+Math.cos(M-.072)*w,c+Math.sin(M-.072)*w],[a+Math.cos(M)*S,c+Math.sin(M)*S],[a+Math.cos(M+.072)*w,c+Math.sin(M+.072)*w]]);u(pt.gold,T,8),s.fillStyle="#fff",s.beginPath(),T(s),s.fill(),n.strokeStyle=pt.red,ye(n,[[a+Math.cos(M)*w*1.05,c+Math.sin(M)*w*1.05],[a+Math.cos(M)*S*.84,c+Math.sin(M)*S*.84]],7)}}n.fillStyle=pt.ink,Ot(n,a,c,.655*o),n.fillStyle=pt.red,Ot(n,a,c,.64*o),n.fillStyle=pt.bone;for(let x=0;x<36;x++){let M=x/36*Ps;Ot(n,a+Math.cos(M)*.595*o,c+Math.sin(M)*.595*o,.02*o)}n.fillStyle=pt.ink,Ot(n,a,c,.545*o),n.fillStyle=pt.gold,Ot(n,a,c,.53*o),s.fillStyle="#fff",Ot(s,a,c,.53*o);let m=.53*o;g(x=>{u(pt.bone,M=>M.ellipse(a+x*m*.36,c-m*.1,m*.2,m*.11,0,0,Ps),9),n.fillStyle=pt.ink,Ot(n,a+x*m*.36,c-m*.1,m*.075),n.strokeStyle=pt.ink,is(n,[[a+x*m*.64,c-m*.26],[a+x*m*.36,c-m*.42],[a+x*m*.1,c-m*.24]],16),n.strokeStyle=pt.red,As(n,a+x*m*.56,c+m*.28,m*.15,1.6,13,x>0?Math.PI:0,x>0?-1:1)}),n.strokeStyle=pt.ink,is(n,[[a-m*.06,c-m*.22],[a-m*.07,c],[a-m*.16,c+m*.18],[a,c+m*.22],[a+m*.16,c+m*.18]],12),u(pt.red,x=>x.ellipse(a,c+m*.47,m*.27,m*.085,0,0,Ps),9),n.strokeStyle=pt.ink,ye(n,[[a-m*.25,c+m*.47],[a+m*.25,c+m*.47]],8),n.fillStyle=pt.blue,Ot(n,a,c-m*.66,m*.095),g(x=>{n.fillStyle=pt.red,Ot(n,a+x*m*.22,c-m*.62,m*.055),n.fillStyle=pt.blue,Ot(n,a+x*m*.38,c-m*.54,m*.045)});let y=t*.865;n.fillStyle="#7a3a1e",n.fillRect(0,y,i,t-y),n.strokeStyle=pt.ink,ye(n,[[0,y],[i,y]],10),n.fillStyle=pt.deep,n.fillRect(0,t*.895,i,t*.055);for(let x=0;x<46;x++)n.strokeStyle=x%2?pt.teal:pt.bone,As(n,(x+.5)*i/46,t*.923,t*.021,1.3,7,Math.PI,1);let f=(x,M,_,w,S)=>{let v=(I,k)=>[x+w*I*_,M+k*_],T=I=>I.map(k=>v(...k)),z=(I,k,X,V,b,R)=>{let C=v(I,k),P=w>0?b:Math.PI-b;n.fillStyle=pt.ink,on(n,...C,(X+.016)*_,(V+.02)*_,P),n.fillStyle=R,on(n,...C,X*_,V*_,P);let U=O=>[C[0]+Math.cos(P)*X*_*O,C[1]+Math.sin(P)*X*_*O];n.strokeStyle=pt.ink,ye(n,[U(.15),U(.92)],4),n.fillStyle=pt.gold,Ot(n,...U(.8),V*_*.24)};for(let I=0;I<9;I++)z(-.02,-.77,.34-Math.abs(I-3)*.016,.06,-Math.PI*(.4+I*.088),[pt.green,pt.teal,pt.blue][I%3]);for(let I=0;I<6;I++)z(-.02,-.77,.19,.052,-Math.PI*(.46+I*.11),[pt.red,pt.ochre][I%2]);u(S.cape,h(T([[-.1,-.6],[-.04,-.6],[-.06,-.36],[-.1,-.06],[-.26,-.05],[-.2,-.34]])),8);for(let I=0;I<4;I++)n.strokeStyle=pt.bone,ye(n,T([[-.125-I*.012,-.46+I*.105],[-.075-I*.004,-.455+I*.105]]),9);d(T([[-.04,-.33],[-.09,-.17],[-.15,-.035]]),.072*_,S.skin2),d(T([[-.15,-.022],[-.07,-.018]]),.032*_,S.skin2),d(T([[.04,-.33],[.13,-.18],[.11,-.035]]),.078*_,S.skin),d(T([[.11,-.022],[.2,-.018]]),.034*_,S.skin),n.strokeStyle=pt.gold,ye(n,T([[.08,-.075],[.148,-.078]]),15),d(T([[-.07,-.56],[-.07,-.43],[.1,-.42]]),.05*_,S.skin2),u(S.skin,h(T([[-.12,-.605],[.1,-.605],[.078,-.34],[-.085,-.34]])),8),u(S.cloth,h(T([[-.105,-.37],[.1,-.37],[.155,-.2],[-.14,-.19]])),8),u(pt.bone,h(T([[.02,-.36],[.1,-.36],[.135,-.095],[.065,-.085]])),7);for(let I=0;I<4;I++){n.fillStyle=[pt.red,pt.blue][I%2];let k=v(.066+I*.011,-.31+I*.056);ai(n,k[0]-.024*_,k[1]-.011*_,.048*_,.022*_,4)}let F=T([[-.1,-.362],[.095,-.362]]);n.strokeStyle=pt.ink,ye(n,F,.046*_),n.strokeStyle=pt.gold,ye(n,F,.03*_),s.strokeStyle="#fff",ye(s,F,.03*_);let G=v(.34,-.645);if(S.item==="bowl"){for(let I=0;I<5;I++){let k=G[0]+(I-2)*.026*_,X=-Math.PI/2+(I-2)*.16,V=.17-Math.abs(I-2)*.03;n.fillStyle=pt.ink,on(n,k,G[1],(V+.015)*_,.06*_,X),n.fillStyle=I%2?pt.ochre:pt.red,on(n,k,G[1],V*_,.045*_,X)}u(pt.teal,I=>{I.arc(G[0],G[1],.095*_,0,Math.PI),I.closePath()},8),n.strokeStyle=pt.bone,ye(n,[[G[0]-.06*_,G[1]+.035*_],[G[0]+.06*_,G[1]+.035*_]],8)}else if(S.item==="maize")for(let I=0;I<3;I++){let k=-Math.PI/2+(I-1)*.34;n.fillStyle=pt.ink,on(n,G[0],G[1]+.05*_,.235*_,.085*_,k),n.fillStyle=I===1?pt.gold:pt.green,on(n,G[0],G[1]+.05*_,.22*_,.068*_,k)}else{for(let I=0;I<12;I++){let k=I/12*Ps,X=G[0]+Math.cos(k)*.072*_,V=G[1]+Math.sin(k)*.072*_;n.fillStyle=pt.ink,on(n,X,V,.066*_,.045*_,k),n.fillStyle=pt.gold,on(n,X,V,.055*_,.03*_,k)}n.fillStyle=pt.ink,Ot(n,...G,.078*_),n.fillStyle=pt.gold,Ot(n,...G,.068*_),s.fillStyle="#fff",Ot(s,...G,.068*_),n.fillStyle=pt.red,Ot(n,...G,.03*_)}d(T([[.07,-.565],[.18,-.44],[.285,-.575]]),.056*_,S.skin),n.strokeStyle=pt.blue,ye(n,T([[.235,-.53],[.262,-.49]]),20),d(T([[-.008,-.63],[0,-.68]]),.06*_,S.skin),u(S.skin,h(T([[-.075,-.79],[.055,-.805],[.128,-.715],[.092,-.7],[.1,-.672],[.06,-.648],[-.03,-.655],[-.082,-.7]])),8);let q=v(.05,-.735);n.fillStyle=pt.bone,n.beginPath(),n.ellipse(q[0],q[1],.022*_,.011*_,0,0,Ps),n.fill(),n.fillStyle=pt.ink,Ot(n,q[0]+w*.006*_,q[1],.009*_),n.strokeStyle=pt.ink,ye(n,T([[.06,-.682],[.094,-.684]]),6),n.strokeStyle=pt.red,ye(n,T([[.03,-.706],[.07,-.7]]),8);let N=T([[-.085,-.79],[.068,-.805]]);n.strokeStyle=pt.ink,ye(n,N,.052*_),n.strokeStyle=pt.gold,ye(n,N,.035*_);for(let I=0;I<4;I++)n.fillStyle=I%2?pt.red:pt.blue,Ot(n,...v(-.065+I*.04,-.793-I*.004),.011*_);for(let[I,k]of[[pt.ink,.036],[pt.teal,.028],[pt.bone,.012]])n.fillStyle=I,Ot(n,...v(-.035,-.712),k*_);for(let I=0;I<8;I++){let k=Math.PI*(.05+I*.128),X=v(-.008+Math.cos(k)*.098,-.605+Math.sin(k)*.072);n.fillStyle=pt.ink,Ot(n,...X,.0205*_),n.fillStyle=I%2?pt.teal:pt.gold,Ot(n,...X,.0155*_)}},p=[{skin:pt.skin,skin2:pt.skin2,cloth:pt.red,cape:pt.blue,item:"sun"},{skin:"#8a3d22",skin2:"#6f2d1a",cloth:pt.teal,cape:pt.red,item:"bowl"},{skin:pt.skin,skin2:pt.skin2,cloth:pt.ochre,cape:pt.green,item:"maize"}];g(x=>[[1.93,0],[2.55,1]].forEach(([M,_])=>f(a-x*M*o,y-4,1.72*o*(_?.97:1),x,p[(_+(x>0?0:1))%3])));for(let x=0;x<90;x++){let M=r()*i,_=t*(.085+r()*.22),w=5+r()*11;if(!(Math.hypot(M-a,_-c)<1.56*o)){n.fillStyle=r()<.5?pt.bone:pt.gold;for(let S=0;S<4;S++)on(n,M,_,w*2,w*.8,S*Math.PI/2)}}g(x=>{for(let M=0;M<4;M++){let _=a+x*(1.42+M*.4)*o,w=t*(.165-M*.012),S=.088*o;n.fillStyle=pt.ink,Ot(n,_,w,S+7),n.fillStyle=pt.bone,Ot(n,_,w,S),n.fillStyle="#123844",M&&Ot(n,_+x*S*(1.25-M*.42),w,S)}});for(let[x,M]of[[0,.062],[.952,.048]]){n.fillStyle=pt.red,n.fillRect(0,x*t,i,M*t),n.strokeStyle=pt.bone,so(n,0,x*t+.008*t,i,M*t-.016*t,44,9),n.strokeStyle=pt.ink;let _=x*t+(x?0:M*t);ye(n,[[0,_],[i,_]],10)}return{color:n.canvas,gold:s.canvas}}var Is=.116,oo=.4,wl=.085,mf=fn+`
float g1(float x,float w){ return exp(-x*x/(w*w)); }
float g2(vec2 p,vec2 c,vec2 r){ vec2 q=(p-c)/r; return exp(-dot(q,q)); }
float dome(vec2 p,vec2 c,vec2 r){ vec2 q=(p-c)/r; return sqrt(max(1.-dot(q,q),0.)); }
float S(float a,float b,float x){ return smoothstep(a,b,x); }
void main(){
  vec2 p=(v-.5)*(${(oo/Is).toFixed(5)}); float r=length(p), a=atan(p.y,p.x); vec2 q=vec2(abs(p.x),p.y); float h=0., m=0.;
  float face=S(1.03,.985,r);
  float f=.20+.50*sqrt(max(1.-r*r*.80,0.));
  // \uBCFC, \uB208\uAD6C\uBA4D, \uB208\uC379
  f+=.050*g2(q,vec2(.47,-.27),vec2(.24,.21));
  f-=.105*g2(q,vec2(.345,.045),vec2(.235,.135));
  float yb=.235+.085*cos((q.x-.36)*4.2); f+=.082*g1(q.y-yb,.052)*S(.05,.16,q.x)*S(.78,.60,q.x);
  // \uBC18\uCBE4 \uAC10\uC740 \uB208
  vec2 ec=vec2(.355,.020); float al=1.-pow(abs(q.x-ec.x)/.235,1.9); float eh=.118*sqrt(max(al,0.)); float ey=(q.y-ec.y)/max(eh,.002);
  if(al>0.&&abs(ey)<1.){ f+=.088*sqrt(1.-ey*ey)*sqrt(max(al,0.)); f-=.045*g1(q.y-ec.y+.028-.05*(1.-al)*.6,.013)*S(.0,.25,al); }
  // \uCF54
  float nw=mix(.062,.118,S(.22,-.20,p.y)); float nz=S(.30,.10,p.y)*S(-.292,-.215,p.y)*mix(.07,.235,S(.22,-.19,p.y)); f+=nz*g1(q.x,nw);
  f+=.075*g2(q,vec2(.112,-.192),vec2(.062,.052)); f-=.05*g2(q,vec2(.060,-.262),vec2(.040,.022));
  // \uC785\uACFC \uD131
  f+=.075*g2(q,vec2(.085,-.415),vec2(.135,.048))+.088*g2(q,vec2(0.,-.520),vec2(.190,.058)); f-=.085*g1(p.y+.462+.018*cos(p.x*9.),.0135)*S(.30,.18,q.x); f-=.045*g2(q,vec2(.275,-.462),vec2(.038,.034));
  f-=.035*g2(p,vec2(0.,-.330),vec2(.030,.055)); f+=.058*g2(p,vec2(0.,-.745),vec2(.20,.13));
  // \uBCFC\uC758 \uC18C\uC6A9\uB3CC\uC774
  { vec2 c=q-vec2(.565,-.33); float ra=length(c), an=atan(c.y,c.x); float sp=abs(fract(ra*13.-an/6.2832)-.5); f-=.016*S(.16,.05,sp)*S(.125,.110,ra)*S(.012,.03,ra); }
  // \uC774\uB9C8 \uB760\uC640 \uBCF4\uC11D
  float bd=q.y-(.560-.20*q.x*q.x); f+=.055*S(-.075,-.060,bd)*S(.088,.072,bd);
  { float id=floor(p.x*9.+.5); vec2 c=vec2(id/9.,.565-.20*(id/9.)*(id/9.)); float R0=abs(id)<.5?.072:.040; if(abs(id)<6.5){ float d=dome(p,c,vec2(R0)); if(d>0.){ f+=.05*d+.01; if(abs(id)<.5||mod(abs(id),2.)<.5) m=max(m,step(.05,d)); } } }
  for(int i=0;i<9;i++){ float an=1.5708+(float(i)-4.)*.20; f+=.050*dome(p,vec2(cos(an),sin(an))*.845,vec2(.050)); }
  h=f*face;
  // \uBC27\uC904 \uD14C
  float rp=sqrt(max(1.-pow((r-1.085)/.060,2.),0.)); h=max(h,(.20+.13*rp*(.80+.20*sin(a*56.+(r-1.085)*52.)))*step(.001,rp));
  // \uD130\uD0A4\uC11D \uACE0\uB9AC
  float rc=(r-1.285)/.118, na=20., fa=abs(fract(a/6.28318*na)-.5)*2.;
  if(abs(rc)<1.25){ float edge=min((1.-fa)*.5*6.28318/na*1.285-.018,(1.-abs(rc))*.118); float cell=S(0.,.016,edge); h=max(h,.235); if(edge>0.){ h=mix(.235,.170+.070*sqrt(max(0.,min(edge*11.,1.))),cell); m=max(m,S(.004,.012,edge)); } }
  // \uAD6C\uC2AC \uACE0\uB9AC\uC640 \uD14C\uB450\uB9AC
  float nb=76.; vec2 bq=vec2((fract(a/6.28318*nb)-.5)*6.28318/nb*1.475,r-1.475); float bb=sqrt(max(1.-dot(bq,bq)/(.049*.049),0.)); h=max(h,.13*step(abs(r-1.475),.07)+.11*bb);
  float ro=sqrt(max(1.-pow((r-1.590)/.055,2.),0.)); h=max(h,(.10+.14*ro)*step(.001,ro));
  // \uB450\uB4DC\uB824 \uD3B8 \uC790\uAD6D\uACFC \uC138\uC6D4\uC758 \uD760\uC9D1
  float ham=fbm(v,vec2(26.),3,3.)*.0065+fbm(v,vec2(9.),3,8.)*.010; vec3 w=worley(v,vec2(34.),5.); ham-=.0055*S(.45,.0,w.x)*step(.4,w.z);
  h+=ham*(1.-m);
  gl_FragColor=vec4(clamp(h*${(Is/wl).toFixed(5)},0.,1.)*S(1.655,1.63,r), m, 0., 1.); }`,El=`
attribute vec4 aux; centroid varying vec3 vP,vN; centroid varying vec2 vU; centroid varying vec4 vA;
#ifdef DISC
uniform sampler2D tDisc; centroid varying vec3 vT,vB;
#endif
void main(){ vec4 l=vec4(position,1.); vec3 n=normal; vU=uv;
  #ifdef DISC
  l.z+=textureLod(tDisc,uv,0.).b*${wl.toFixed(4)}; vA=vec4(1.,.5,0.,0.); vT=mat3(modelMatrix)*vec3(1.,0.,0.); vB=mat3(modelMatrix)*vec3(0.,1.,0.); n=vec3(0.,0.,1.);
  #else
  vA=aux;
  #endif
  #ifdef USE_INSTANCING
  l=instanceMatrix*l; n=mat3(instanceMatrix)*n; vU+=instanceMatrix[3].xz*3.;
  #endif
  vec4 w=modelMatrix*l; vP=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`,Al=Bn+`
centroid varying vec3 vP,vN; centroid varying vec2 vU; centroid varying vec4 vA; uniform samplerCube tEnv; uniform float uEnvK; uniform vec3 uCol;
#ifdef DISC
uniform sampler2D tDisc; centroid varying vec3 vT,vB;
#endif
vec3 env(vec3 r, float ro){ // \uD640\uC744 \uB2F4\uC740 \uD050\uBE0C\uB9F5 + \uBA38\uB9AC \uC704 \uBE5B\uAE30\uB465\uC774 \uB9CC\uB4DC\uB294 \uD070 \uAD11\uC6D0
  vec3 e=textureLod(tEnv,r,ro*6.5).rgb*uEnvK; float b=dot(r,uSunDir); vec3 s=uSunCol;
  e+=s*(.030*pow(sat(b*.5+.5),3.)+.34*pow(sat(b),mix(70.,9.,ro)));
  float st=textureLod(tNoise,vec2(atan(r.x,r.z)*.35,r.y*.16),0.).r; e+=s*.075*smoothstep(.45,.75,st)*smoothstep(-.1,.5,r.y)*(1.-smoothstep(.5,.95,r.y));
  return e; }
void main(){
  Surf s; s.P=vP; s.V=normalize(uCam-vP); s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; s.trans=vec3(0.); s.metal=1.; s.cav=1.; s.ao=vA.x; float inlay=INLAY;
  #ifdef DISC
  vec4 h=texture(tDisc,vU); vec2 n=h.xy*2.-1.; s.N=normalize(normalize(vT)*n.x+normalize(vB)*n.y+s.N*sqrt(max(1.-dot(n,n),.02))); inlay=smoothstep(.3,.7,h.a);
  vec4 lo=textureLod(tDisc,vU,4.5); s.ao=clamp(.62+(h.z-lo.z)*7.,.12,1.); vec4 d=texture(tStone,vU*9.), e=texture(tStone,vU*2.3);
  #else
  vec4 d=texture(tStone,vU*6.), e=texture(tStone,vU*1.7); s.N=normalize(s.N+(vec3(d.x,d.y,d.z)-.5)*.10);
  #endif
  // \uC624\uBAA9\uD55C \uACF3\uC5D4 \uC5B4\uB450\uC6B4 \uB54C, \uBCFC\uB85D\uD55C \uACF3\uC740 \uB2F3\uC544\uC11C \uBC18\uC9DD\uC778\uB2E4
  vec3 gold=vec3(1.0,.635,.20)*uCol; float grime=smoothstep(.75,.25,s.ao)*.75+.20*smoothstep(.55,.75,e.w); s.alb=mix(gold,vec3(.26,.145,.055),grime); s.rough=clamp(.17+.14*(d.z-.5)+.16*smoothstep(.4,.8,e.b)+.32*grime,.08,.8);
  if(inlay>.01){ vec3 tq=mix(vec3(.030,.235,.225),vec3(.085,.40,.35),e.z); tq=mix(tq,vec3(.10,.07,.03),smoothstep(.62,.72,e.w)*.6); s.alb=mix(s.alb,tq,inlay); s.metal=1.-inlay; s.rough=mix(s.rough,.16,inlay); }
  // \uAC00\uB294 \uC0B4\uACFC \uAD6C\uC2AC\uCC98\uB7FC \uD55C \uD53D\uC140 \uC548\uC5D0\uC11C \uD718\uB294 \uACF3\uC740 \uBC18\uC0AC\uB97C \uB113\uAC8C \uD3B8\uB2E4
  vec3 dx=dFdx(s.N),dy=dFdy(s.N); { float r2=s.rough*s.rough; s.rough=sqrt(sqrt(r2*r2+min((dot(dx,dx)+dot(dy,dy))*.25,.18))); }
  float NoV=dot(s.N,s.V); NoV=clamp(NoV+.5*fwidth(NoV),.02,1.); vec3 F0=F0of(s); vec3 c=lightAll(s);
  float fr=pow(1.-NoV,5.); vec3 F=F0+(max(vec3(1.-s.rough),F0)-F0)*fr, e0=vec3(0.);
  #ifdef DISC
  e0=env(reflect(-s.V,s.N),s.rough);
  #else
  // \uAC00\uC7A5\uC790\uB9AC\uC5D0\uC11C\uB294 \uBC18\uC0AC\uAC00 \uD55C \uD53D\uC140\uBCF4\uB2E4 \uAC00\uB298\uAC8C \uB20C\uB9B0\uB2E4: \uD53D\uC140 \uC548 \uB124 \uACF3\uC758 \uBC18\uC0AC\uB97C \uD3C9\uADE0\uD574 \uC810\uC120\uC73C\uB85C \uB04A\uAE30\uC9C0 \uC54A\uAC8C \uD55C\uB2E4
  for(int i=0;i<4;i++){ vec2 o=i==0?vec2(.125,.375):i==1?vec2(-.375,.125):i==2?vec2(-.125,-.375):vec2(.375,-.125); e0+=env(reflect(-s.V,normalize(s.N+dx*o.x+dy*o.y)),s.rough)*.25; }
  #endif
  c+=e0*F*mix(s.ao,1.,.25);
  // \uB450\uB4DC\uB9B0 \uBA74\uC5D0 \uBC15\uD78C \uC791\uC740 \uAC70\uC6B8\uB4E4: \uCE74\uBA54\uB77C\uAC00 \uC6C0\uC9C1\uC774\uBA74 \uD558\uB098\uC529 \uBC88\uCA4D\uC778\uB2E4
  { vec3 q=s.P*520.; vec3 id=floor(q), f=fract(q)-.5; vec3 h=fract(sin(vec3(dot(id,vec3(127.1,311.7,74.7)),dot(id,vec3(269.5,183.3,246.1)),dot(id,vec3(113.5,271.9,124.6))))*43758.5453); vec3 mn=normalize(s.N+(h-.5)*.85); vec3 H=normalize(s.V+uSunDir); float g=smoothstep(.985,.9985,dot(mn,H))*smoothstep(.5,.15,length(f))*step(.70,h.x); c+=uSunCol*vec3(1.1,.80,.38)*g*6.*gobo(s.P,2.)*(1.-inlay)*s.ao; }
  gl_FragColor=vec4(c,1.); }`,gf="attribute vec4 aux; varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vU=uv; vA=aux; gl_Position=projectionMatrix*viewMatrix*w; }",vf=Bn+`
varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; uniform sampler2D tPaint,tGoldM; uniform vec2 uSize;
void main(){
  Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 N=normalize(vN); vec3 T=normalize(cross(vec3(0.,1.,0.),N)); s.trans=vec3(0.); s.ao=1.;
  vec2 q=vU*uSize; vec4 d=texture(tStone,q*.55), e=texture(tStone,q*1.9+.3), m=texture(tMacro,q*.19+.15), m2=texture(tMacro,q*.47+.6);
  vec3 paint=pow(texture(tPaint,vU).rgb,vec3(2.2)); float gm=texture(tGoldM,vU).r;
  // \uBC97\uACA8\uC9C4 \uC790\uB9AC: \uAC00\uC7A5\uC790\uB9AC\uB294 \uBC1D\uC740 \uC11D\uD68C, \uC548\uCABD\uC740 \uB9E8\uB3CC
  float edge=min(min(vU.x,1.-vU.x)*1.9,min(vU.y,1.-vU.y)); float pe=m.r*.75+m2.r*.35+.10*(e.z-.5)+.16*smoothstep(.10,0.,edge)-.05; float peel=smoothstep(.655,.668,pe), rim=smoothstep(.630,.655,pe)*(1.-peel);
  vec3 bare=mix(vec3(.30,.23,.16),vec3(.46,.37,.27),d.z), lime=vec3(.62,.56,.45);
  paint*=.72+.5*e.z; paint=mix(paint,lime*.8,.10+.20*smoothstep(.45,.75,m2.b)); paint*=mix(1.,.45,smoothstep(.56,.86,m.g));
  float flake=smoothstep(.60,.64,e.w*.6+m2.r*.45); paint=mix(paint,lime*.85,flake*.35);
  s.alb=mix(mix(paint,lime,rim*.85),bare,peel); gm*=(1.-peel)*(1.-rim)*(1.-flake)*smoothstep(.75,.45,m2.b);
  vec2 n=(d.xy*2.-1.)*mix(.35,1.,peel)+(e.xy*2.-1.)*.35;
  s.N=normalize(N+T*n.x+vec3(0.,1.,0.)*n.y); s.metal=gm*.85; s.alb=mix(s.alb,vec3(1.,.72,.30)*(.6+.5*e.z),gm*.55); s.rough=mix(.86,.34,gm); s.cav=(.6+.4*smoothstep(.2,.5,d.z))*mix(1.,.72,peel);
  gl_FragColor=vec4(lightAll(s),1.); }`;var Rl=Math.PI/180,Ls=Math.PI*2,Cl=ke.hall.floor,bh=60,Ox=240,rs=-2.49,Th=Cl+.66;function xf(i,t){let e=i.group,n=jt(4242),s=new Ue;s.position.set(ue[0],0,ue[2]),s.rotation.y=bh*Rl,e.add(s);{let y=new Ft,f=jt(9),p={rnd:f,res:.13,r:.03,bump:.012,chip:.07,skip:"y",front:2,aoK:2};y.block([0,Th+.09,0],[1.62,.18,1.12],{...p,breakage:1});for(let w=0;w<3;w++)y.block([(w-1)*.46,Th+.525,0],[.455,.69,.84],{...p,ground:.25,aoK:.6,breakage:.2});y.block([0,rs-.085,0],[1.56,.17,1.06],{...p,aoK:1.2,breakage:1,breakSize:1.3}),y.block([0,rs+.045,-.02],[.5,.09,.34],{...p,r:.015,breakage:.5});let x=new Nt(y.build(),bn(-.2,.14,0,Cl,!1,{tone:Tl}));s.add(x),t.caster(x,{zone:"h"}),i.casters.push(x);let M=Bi(lr(1500,560,77,!0),[1.34,.5],.035,{seed:17,ra:.014,rb:.008,ero:.7}),_=new Nt(Yn(1.34,.5,110,40),Xn(M,[1.34,.5],.035,-.2,.1,{floorY:Cl,tone:Tl}));_.position.set(0,Th+.52,.428),s.add(_)}let r=2048,o=jr(r,r,mf,{},wl/(2*oo/r),{wrap:$e,type:tn}),l=new Ms(256,{type:tn,generateMipmaps:!0,minFilter:un}),a={value:1.5},c=()=>({tEnv:{value:l.texture},uEnvK:a,uCol:{value:new kt(1,1,1)},tDisc:{value:o}}),u=Sn({vs:El,fs:Al,defines:{DISC:1,INLAY:"0."},uniforms:c(),side:Ne}),h=Sn({vs:El,fs:Al,defines:{INLAY:"0."},uniforms:c(),side:Ne}),d=Sn({vs:El,fs:Al,defines:{INLAY:"1."},uniforms:c()}),g=(y,f,p=s,x=!0)=>{let M=new Nt(y.build(),f);return p.add(M),x&&i.casters.push(M),M},m=new Ue;m.position.set(0,ue[1],0),m.rotation.x=-.1,s.add(m);{let y=new Ft,f=Is*1.655;y.grid(220,120,(p,x)=>{let M=-p*Ls,_=f*Math.pow(x,.9);return[Math.cos(M)*_,Math.sin(M)*_,0]},{uv:(p,x,M)=>[M[0]/oo+.5,M[1]/oo+.5]}),g(y,u,m)}{let y=new Ft,f=24,p=Is*1.6;for(let x=0;x<f;x++){let M=x/f*Ls+Math.PI/2,_=x%2,w=_?.082:.108+(x%6===0?.014:0),S=_?.0105:.0165;y.grid(8,16,(v,T)=>{let z=v*Ls,F=_?Math.sin(T*9.5)*.0065*(1-T*.3):0,G=S*(_?(1-Math.pow(T,2.5))*.85+.02:(1-T)*.98+.02),q=p+T*w,N=Math.cos(z)*G+F,I=Math.sin(z)*.0075*(1-T*.7)+.006+Math.max(0,Math.sin(z))*.004*(1-T);return[Math.cos(M)*q-Math.sin(M)*N,Math.sin(M)*q+Math.cos(M)*N,I]},{uv:(v,T)=>[v*.05+x*.13,T*.12]})}y.grid(48,1,(x,M)=>[Math.cos(x*Ls)*Is*1.66*M,Math.sin(x*Ls)*Is*1.66*M,-.004],{uv:(x,M,_)=>[_[0],_[1]]}),g(y,h,m)}{let y=new Ft,f=rs+.09;y.lathe([[0,f],[.15,f],[.152,f+.01],[.143,f+.014],[.12,f+.016],[.118,f+.03],[.108,f+.034],[.082,f+.036],[.07,f+.05],[0,f+.054]],{seg:48,sub:2,post:(p,x,M)=>[p,x,M*.72]});for(let p of[-1,1]){let x=[[.022,.04],[.085,.062],[.148,.12],[.176,.2],[.16,.278],[.136,.33],[.15,.376],[.186,.386],[.206,.36],[.194,.334],[.176,.342],[.178,.356]].map(([_,w],S)=>new K(p*_,f+w,S<3?.004:-.014+(S>6?.012:0))),M=new Nr(x,!1,"centripetal").getPoints(150).map(_=>[_.x,_.y,_.z]);y.tube(M,_=>.0125*(1-_*.48)+(_>.05&&_<.5?.0016*Math.pow(Math.abs(Math.sin(_*88)),.6):0),{seg:12})}y.tube([[0,f+.04,-.016],[0,f+.16,-.02],[0,f+.3,-.022],[0,f+.42,-.014]],p=>.011-.003*p,{seg:10}),y.lathe([[0,.1],[.02,.104],[.026,.116],[.02,.128],[0,.132]],{seg:16,sub:2,c:[0,f,-.018]}),g(y,h)}{let y=new Ft,f=[];y.lathe([[.004,.0016],[.0045,-.0016],[.0185,-.0018],[.0205,0],[.0195,.0018],[.0175,.0018],[.0168,.001],[.0085,.001],[.0078,.0019],[.004,.0016]],{seg:20});let p=(I,k,X,V,b)=>{for(let R=0;R<X;R++){let C=Math.pow(n(),.6)*V,P=n()*Ls,U=I+Math.cos(P)*C,O=k+Math.sin(P)*C*.8,D=1-C/V;Math.abs(U)<.26&&O<.17||Math.abs(U)>.74||O>.5||Math.hypot(Math.abs(U)-.51,O-.35)<.075||f.push(ze(U,rs+.003+b*D*n(),O,n.r(-.5,.5)*(.25+D),n()*6,n.r(-.5,.5)*(.25+D),n.r(.85,1.15)))}},x=new Ft;x.lathe([[0,0],[.07,0],[.073,.007],[.058,.016],[.024,.03],[.018,.075],[.026,.088],[.018,.101],[.026,.118],[.075,.142],[.11,.18],[.12,.222],[.127,.232],[.12,.233],[.113,.222],[.1,.186],[.06,.16],[0,.152]],{seg:48,sub:2});let M=x.build();for(let[I,k,X]of[[-.5,.36,1],[.52,.34,.94]]){let V=new Nt(M,h);V.position.set(I,rs+.002,k),V.scale.setScalar(X),s.add(V),i.casters.push(V);for(let b=0;b<95;b++){let R=Math.sqrt((b+.5)/95)*.108,C=b*2.39996+n()*.4,P=.07*(1-(R/.115)**2);f.push(ze(I+Math.cos(C)*R*X,rs+(.214+P+.006*n())*X,k+Math.sin(C)*R*X,Math.sin(C)*R*9*.9+n.r(-.35,.35),0,-Math.cos(C)*R*9*.9+n.r(-.35,.35),n.r(.9,1.1)))}}p(-.43,.2,150,.24,.085),p(.45,.16,130,.22,.075),p(-.1,.36,34,.26,.008),p(.2,.4,26,.2,.006),p(.34,.42,20,.14,.006);let _=(I,k,X)=>{let V=new En(I,k,X.length);X.forEach((b,R)=>V.setMatrixAt(R,b)),V.computeBoundingSphere(),s.add(V)};_(y.build(),h,f);let w=new Ft;w.lathe([[0,0],[.04,0],[.042,.004],[.03,.01],[.01,.02],[.0085,.052],[.014,.06],[.009,.068],[.014,.078],[.036,.096],[.047,.125],[.049,.158],[.052,.166],[.049,.167],[.045,.158],[.042,.125],[.03,.1],[0,.092]],{seg:40,sub:2});let S=w.build();for(let[I,k,X,V,b]of[[-.335,.05,1.15,0,0],[.37,0,1,0,0],[.545,.3,.9,.3,1.45]]){let R=new Nt(S,h);R.position.set(I,rs+.002+(b?.045:0),k),R.rotation.set(V,.6,b),R.scale.setScalar(X),s.add(R),i.casters.push(R)}let v=new Ft;v.grid(14,9,(I,k)=>{let X=-I*Ls,V=(k-.5)*Math.PI;return[Math.cos(X)*Math.cos(V),Math.sin(V),Math.sin(X)*Math.cos(V)]},{wrapU:!0});let T=v.build(),z=[[],[]],F=I=>[-.06+.46*(I-.5)+.05*Math.sin(I*12),.3+.075*Math.sin(I*7.5+.6)+.02*Math.cos(I*17)],G=null,q=0,N=0;for(let I=0;I<=1;I+=.0015){let k=F(I);if(G&&(q+=Math.hypot(k[0]-G[0],k[1]-G[1])),G=k,q>.0165){q=0;let X=N%5===0,V=X?.0105:.0074;z[X?0:1].push(ze(k[0],rs+V,k[1],0,N,0,V)),N++}}_(T,h,z[0]),_(T,d,z[1])}{let y=pf(),f=[y.color,y.gold].map(_=>{let w=new _i(_);return w.anisotropy=8,w.generateMipmaps=!0,w.minFilter=un,w}),p=new Ft,x=ke.hall.R-.02;p.grid(64,12,(_,w)=>Ve(Ox+(_-.5)*zi.W/x/Rl,x-.012*me(_*7,w*4,3,2),Cl+.8+w*zi.H),{uv:(_,w)=>[1-_,w],flip:!0});let M=new Nt(p.build(),Sn({vs:gf,fs:vf,uniforms:{tPaint:{value:f[0]},tGoldM:{value:f[1]},uSize:{value:new zt(zi.W,zi.H)}}}));e.add(M)}return{face:s,env:l,sun:m,capture(y){let f=new $i(.45,40,l);f.position.set(ue[0]+Math.sin(bh*Rl)*.1,ue[1]+.12,ue[2]+Math.cos(bh*Rl)*.1),s.visible=!1,f.update(pe.gl,y),s.visible=!0}}}var ao=3200,Pl=class{constructor(){let t=new Ji,e=jt(909),n=new Float32Array(ao*4),s=new Float32Array(ao*4);for(let o=0;o<ao*4;o++)n[o]=e(),s[o]=e();t.setAttribute("position",new Ae(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),t.setIndex([0,1,2,0,2,3]),t.setAttribute("iR",new Fn(n,4)),t.setAttribute("iS",new Fn(s,4)),t.instanceCount=ao,this.u={uT:ft.uT,uTorch:ft.uTorch,uTorchN:ft.uTorchN,uTorchCol:ft.uTorchCol,uSunDir:ft.uSunDir,uSunCol:ft.uSunCol,tGobo:ft.tGobo,uGoboX:ft.uGoboX,uGoboY:ft.uGoboY,uSunMat:ft.uSunMat,tSunSh:ft.tSunSh,tNoise:ft.tNoise,tDepth:{value:null},uNF:{value:null},uPx:{value:null},uDof:{value:null},uFoc:{value:1},uK:{value:new $t},uO:{value:new K},uWarm:{value:1},uFade:{value:1}},this.mat=new Ie({transparent:!0,depthTest:!1,depthWrite:!1,blending:ii,blendSrc:On,blendDst:On,premultipliedAlpha:!0,uniforms:this.u,defines:{ZONE:0},vertexShader:`precision highp float; precision highp sampler2DShadow; attribute vec4 iR,iS; varying vec2 vU; varying vec3 vC; varying vec2 vZ;
      uniform float uT,uFoc,uWarm,uFade; uniform vec4 uTorch[${ri}]; uniform int uTorchN; uniform vec3 uTorchCol,uSunDir,uSunCol,uO; uniform sampler2D tGobo,tNoise; uniform vec4 uGoboX,uGoboY,uDof,uK; uniform mat4 uSunMat; uniform sampler2DShadow tSunSh; uniform vec2 uPx;
      float sh(vec3 P){ vec3 c=(uSunMat*vec4(P,1.)).xyz; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.) return 1.; return texture(tSunSh,vec3(c.xy,c.z-.002)); }
      void main(){
        vec3 P; float ph=iR.w*6.2832; vec3 w=vec3(sin(uT*.31+ph)+.5*sin(uT*.73+ph*2.3),sin(uT*.27+ph*1.7),cos(uT*.35+ph*1.3)+.5*cos(uT*.67+ph*3.1));
        #if ZONE==2
        // \uBE5B\uAE30\uB465 \uC548: \uC544\uB798\uB85C \uCC9C\uCC9C\uD788 \uAC00\uB77C\uC549\uC73C\uBA70 \uB3C8\uB2E4
        vec3 A=uSunDir, X=normalize(vec3(1.,0.,0.)-A*A.x), Y=cross(A,X); float h=fract(iR.x*1.-uT*(.004+.008*iS.x)), a=iR.y*6.2832+uT*.06*(iS.y-.35), q=1.50*sqrt(iR.z);
        // \uC544\uB798\uCABD(\uBCF4\uBB3C \uB458\uB808)\uC5D0 \uB354 \uB9CE\uC774 \uBAA8\uC778\uB2E4
        h=mix(h*h,h,.45); P=uO+A*(h*8.2-.75)+(X*cos(a)+Y*sin(a))*q+w*.10; vec4 up=textureLod(tNoise,P.xz*.22+vec2(uT*.012,-uT*.02),0.); P+=(up.rgb-.5)*vec3(.7,.35,.7);
        #else
        vec3 lo=uO-uK.xyz, B=uK.xyz*2.; vec3 dr=vec3(.035,-.018,.02)*uT*(.4+iS.x); P=lo+fract(iR.xyz+dr/B-lo/B)*B; P+=w*.07;
        #endif
        vec4 e=viewMatrix*vec4(P,1.); float z=-e.z; vZ=vec2(z,0.);
        // \uBC1B\uB294 \uBE5B
        vec3 L=vec3(0.); float flake=(.09+1.15*pow(iS.z,6.))*(.55+1.5*pow(.5+.5*sin(uT*(1.3+2.6*iS.y)+ph*5.),8.));
        #if ZONE==1
        for(int i=0;i<${ri};i++){ if(i>=uTorchN) break; vec3 D=uTorch[i].xyz-P; L+=uTorchCol*uTorch[i].w/(dot(D,D)+.10); } L*=.16;
        #else
        float g=textureLod(tGobo,vec2(dot(P,uGoboX.xyz)+uGoboX.w,dot(P,uGoboY.xyz)+uGoboY.w),2.).g; L=uSunCol*g*sh(P);
        #if ZONE==2
        // \uAE08\uC5D0 \uB418\uBE44\uCE5C \uBE5B: \uBCF4\uBB3C \uAC00\uAE4C\uC774\uC758 \uBA3C\uC9C0\uB294 \uB530\uB73B\uD558\uB2E4
        { vec3 D=P-uO; vec3 off=D-uSunDir*dot(D,uSunDir); L*=smoothstep(1.62,1.25,length(off)); L*=mix(vec3(1.),vec3(1.30,.92,.42),exp(-dot(D,D)*.55))*uWarm; }
        #endif
        #endif
        #if ZONE==0
        if(P.z<-.3) L*=0.; L*=vec3(.95,1.,.70);
        #endif
        // \uD06C\uAE30: \uC2E4\uC81C \uC9C0\uB984\uACFC \uCC29\uB780\uC6D0. \uB113\uC5B4\uC9C4 \uB9CC\uD07C \uC605\uC5B4\uC9C4\uB2E4(\uC81C\uACF1\uBCF4\uB2E4 \uB290\uB9AC\uAC8C: \uB208\uC5D0 \uB0A8\uB3C4\uB85D)
        float r0=uK.w*(.35+.95*iS.z*iS.z)*uFoc/z, co=min(abs(uDof.y*(1.-uDof.x/max(z,.05))),uDof.z*.85), rad=max(r0,.62)+co*.92;
        float k=min(r0/.62,1.); k*=k; float sp=min(1.,1.7*pow(max(r0,.62)/rad,1.62)); vC=L*flake*k*sp*smoothstep(.12,.55,z)*uFade; vZ.y=rad;
        if(z<.1||dot(vC,vec3(1.))<.004){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vU=position.xy; vec4 c=projectionMatrix*e; c.xy+=position.xy*(rad+.8)*2.*uPx*c.w; gl_Position=c; }`,fragmentShader:`precision highp float; varying vec2 vU; varying vec3 vC; varying vec2 vZ; uniform sampler2D tDepth; uniform vec2 uNF,uPx;
      void main(){ float d=length(vU)*(vZ.y+.8), e=clamp(vZ.y+.5-d,0.,1.); if(e<=0.) discard; float q=d/vZ.y; e*=mix(1.,.72+.42*q*q,smoothstep(2.,7.,vZ.y)); float s=uNF.x*uNF.y/(uNF.y-texture(tDepth,gl_FragCoord.xy*uPx).r*(uNF.y-uNF.x)); e*=smoothstep(-.02,.08,s-vZ.x); gl_FragColor=vec4(vC*e,0.); }`});let r=this.mat;this.mats=[0,1,2].map(o=>{let l=new Ie({transparent:!0,depthTest:!1,depthWrite:!1,blending:ii,blendSrc:On,blendDst:On,premultipliedAlpha:!0,vertexShader:r.vertexShader,fragmentShader:r.fragmentShader});return l.uniforms=this.u,l.defines={ZONE:o},l}),this.mesh=new Nt(t,this.mats[2]),this.mesh.frustumCulled=!1,this.geo=t,this.scene=new je,this.scene.add(this.mesh),this.scene.matrixWorldAutoUpdate=!1}render(t,e,n,s,r,o){let l=this.u,a=r<5.2?0:r<12.9?1:2,c=t.height,u=s.matrixWorld.elements;l.tDepth.value=e.tDepth.value,l.uNF.value=e.uNF.value,l.uPx.value=e.uPx.value,l.uDof.value=n.value,l.uFoc.value=c/(2*Math.tan(s.fov*Math.PI/360)),a===2?(l.uWarm.value=1-.58*ie(15.4,16.5,r),l.uO.value.set(ue[0],ue[1],ue[2]+o),l.uK.value.set(0,0,0,.0021),this.geo.instanceCount=Math.round(ao*(1-.55*ie(15.2,16.4,r)))):a===1?(l.uK.value.set(1.7,1.5,3.2,.0017),l.uO.value.set(0,1.5,u[14]-3),this.geo.instanceCount=900):(l.uK.value.set(2.6,1.9,3,.0024),l.uO.value.set(u[12],1.5,u[14]-2.8),this.geo.instanceCount=1500),l.uFade.value=a===2?ie(12.9,13.5,r):a===1?ie(5.2,5.9,r)*(1-ie(12.4,12.86,r)):1,this.mesh.material=this.mats[a],pe.gl.setRenderTarget(t),pe.gl.render(this.scene,s)}};var Qt={monstera:0,taro:1,banana:2,oval:3,fern:4,palm:5,spray:6,ivy:7},os=512,Ns=1024,Il=Math.PI*2;function Bx(){let i=()=>{let m=document.createElement("canvas");m.width=os*4,m.height=Ns*2;let y=m.getContext("2d");return y.fillStyle="#000",y.fillRect(0,0,m.width,m.height),y.fillStyle=y.strokeStyle="#fff",y.lineCap=y.lineJoin="round",y},t=i(),e=i(),n=jt(606),s=(m,y)=>{let f=m%4*os+os/2,p=(Math.floor(m/4)+1)*Ns-14,x=(M,_)=>[f+M*os*.47,p-_*(Ns-28)];for(let M of[t,e])M.save(),M.beginPath(),M.rect(m%4*os,Math.floor(m/4)*Ns,os,Ns),M.clip();y(x);for(let M of[t,e])M.restore()},r=(m,y)=>{t.beginPath(),y.forEach((f,p)=>{let x=m(...f);p?t.lineTo(...x):t.moveTo(...x)}),t.closePath(),t.fill()},o=(m,y,f,p=1)=>{e.globalAlpha=p;for(let x=0;x<y.length-1;x++)e.lineWidth=f*(1-.75*x/(y.length-1)),e.beginPath(),e.moveTo(...m(...y[x])),e.lineTo(...m(...y[x+1])),e.stroke();e.globalAlpha=1},l=(m,y,f,p,x=16)=>Array.from({length:x+1},(M,_)=>{let w=_/x,S=1-w;return[0,1].map(v=>S*S*S*m[v]+3*S*S*w*y[v]+3*S*w*w*f[v]+w*w*w*p[v])}),a=m=>[...m,...m.slice().reverse().map(([y,f])=>[-y,f])],c=(m,y,f,p,x=9)=>Array.from({length:x+1},(M,_)=>{let w=_/x;return[y*f*w,m+p*Math.pow(w,1.5)]}),u=m=>{t.globalCompositeOperation="destination-out",m(),t.globalCompositeOperation="source-over"},h=[...l([0,.17],[-.1,.05],[-.42,-.02],[-.66,.05]),...l([-.66,.05],[-.98,.16],[-1,.4],[-.8,.6]),...l([-.8,.6],[-.62,.78],[-.25,.9],[0,1])];s(Qt.monstera,m=>{r(m,a(h)),o(m,[[0,0],[0,.3],[0,.6],[0,.99]],15);for(let y of[-1,1])for(let f=0;f<7;f++){let p=.17+f*.105,x=.1+f*.022;o(m,c(p,y,.95,x),8);for(let M=1;M<4;M++)o(m,c(p+M*.026,y,.55,x*.9),2.5,.35);f<6&&u(()=>{let M=p+.055,_=.34+n()*.14,w=c(M,y,1.15,x*1.15,14).filter(v=>Math.abs(v[0])>_);t.lineWidth=15+n()*10,t.beginPath(),w.forEach((v,T)=>T?t.lineTo(...m(...v)):t.moveTo(...m(...v))),t.stroke();let S=m(y*(.17+n()*.06),M+.022);t.beginPath(),t.ellipse(S[0],S[1],20+n()*8,9+n()*5,-y*.55,0,Il),t.fill()})}}),s(Qt.taro,m=>{let y=h.map(([f,p],x)=>[f*(.94+.025*Math.sin(x*1.3)),p]);r(m,a(y)),o(m,[[0,.02],[0,.4],[0,.99]],17);for(let f of[-1,1]){o(m,[[0,.18],[f*.3,.11],[f*.62,.09]],12);for(let p=0;p<7;p++){let x=.19+p*.105;o(m,c(x,f,.9-p*.07,.15+p*.012),9);for(let M=1;M<5;M++)o(m,c(x+M*.021,f,.8-p*.07,.15),2,.3)}}}),s(Qt.banana,m=>{let y=[];for(let f=0;f<=50;f++){let p=f/50;y.push([-.94*Math.pow(Math.sin(Math.PI*Math.pow(p,.82)),.62),p])}r(m,a(y)),o(m,[[0,0],[0,.5],[0,1]],26);for(let f of[-1,1]){for(let p=0;p<64;p++)o(m,c(p/64*.97,f,1,.055,5),3.5,.28+.4*n());u(()=>{for(let p=0;p<9;p++){let x=.1+n()*.78,M=.18+n()*.72,_=.004+n()*.012,w=m(f*(1-M),x+.055*(1-M)**1.5),S=m(f*1.1,x+.058-_),v=m(f*1.1,x+.058+_);t.beginPath(),t.moveTo(...w),t.lineTo(...S),t.lineTo(...v),t.fill()}})}}),s(Qt.oval,m=>{let y=[];for(let f=0;f<=40;f++){let p=f/40;y.push([-.86*Math.pow(Math.sin(Math.PI*Math.pow(p,.9)),.8)*(1-.35*Math.pow(p,5)),p])}r(m,a(y)),o(m,[[0,0],[0,.5],[0,1]],16);for(let f of[-1,1])for(let p=0;p<10;p++)o(m,c(.06+p*.085,f,.84,.13),7,.9),o(m,c(.1+p*.085,f,.8,.13),2.5,.35)});let d=(m,y,f,p,x,M,_=0)=>{let w=m(y,f),S=m(p,x),v=S[0]-w[0],T=S[1]-w[1],z=Math.hypot(v,T),F=-T/z,G=v/z,q=[(w[0]+S[0])/2+F*_*z,(w[1]+S[1])/2+G*_*z];t.beginPath(),t.moveTo(...w),t.quadraticCurveTo(q[0]+F*M,q[1]+G*M,...S),t.quadraticCurveTo(q[0]-F*M,q[1]-G*M,...w),t.fill(),e.lineWidth=Math.max(2,M*.28),e.beginPath(),e.moveTo(...w),e.quadraticCurveTo(...q,...S),e.stroke()};s(Qt.fern,m=>{t.lineWidth=9,t.beginPath(),t.moveTo(...m(0,0)),t.lineTo(...m(0,.97)),t.stroke(),o(m,[[0,0],[0,.5],[0,.97]],10);for(let y=0;y<34;y++){let f=.1+y/34*.88,p=.93*Math.pow(Math.sin(Math.PI*(.12+.88*Math.pow(1-f,.75)*.98)),.9)*(f<.3?.55+1.5*f:1);for(let x of[-1,1]){let M=x*p,_=f+.05*p+.012;d(m,0,f,M,_,9.5);for(let w=1;w<9;w++){let S=w/9,v=m(x*p*S,f+(_-f)*S),T=7.5*(1-S*.75);for(let z of[-1,1])t.beginPath(),t.ellipse(v[0]+x*2,v[1]+z*T,T*.62,T*.95,x*z*.35,0,Il),t.fill()}}}}),s(Qt.palm,m=>{t.lineWidth=11,t.beginPath(),t.moveTo(...m(0,0)),t.lineTo(...m(0,.95)),t.stroke(),o(m,[[0,0],[0,.5],[0,.95]],12);for(let y=0;y<30;y++){let f=.1+y/30*.84,p=.96*(f<.25?.45+2.2*f:1)*(1-Math.pow(f,4)*.75);for(let x of[-1,1])d(m,0,f,x*p*(.95+n()*.05),Math.min(.995,f+.135*p+n()*.01),9+n()*2,x*.06)}});let g=(m,y,f,p,x,M)=>{let _=m(y,f);for(let w of[t,e])w.save(),w.translate(..._),w.rotate(p);t.beginPath(),t.moveTo(0,0),t.bezierCurveTo(-M,-x*.25,-M*.85,-x*.72,0,-x),t.bezierCurveTo(M*.85,-x*.72,M,-x*.25,0,0),t.fill(),e.lineWidth=5,e.beginPath(),e.moveTo(0,0),e.lineTo(0,-x*.95),e.stroke(),e.lineWidth=2,e.globalAlpha=.5;for(let w=1;w<6;w++)for(let S of[-1,1])e.beginPath(),e.moveTo(0,-x*w*.15),e.lineTo(S*M*.62,-x*(w*.15+.13)),e.stroke();e.globalAlpha=1;for(let w of[t,e])w.restore()};return s(Qt.spray,m=>{let y=(p,x,M)=>{t.lineWidth=M,t.beginPath(),t.moveTo(...m(...p)),t.lineTo(...m(...x)),t.stroke(),e.lineWidth=M*.7,e.beginPath(),e.moveTo(...m(...p)),e.lineTo(...m(...x)),e.stroke()};y([0,0],[.04,.78],8),y([0,.22],[-.45,.52],5),y([.02,.34],[.5,.62],5);let f=[[.04,.76,.05,235,62],[.03,.62,-.75,220,58],[.03,.66,.85,205,56],[-.45,.5,-.45,215,58],[-.36,.44,-1.35,180,50],[-.28,.4,.15,190,50],[.5,.6,.5,215,58],[.38,.54,1.3,180,50],[.28,.48,-.1,185,50],[0,.16,-1.15,190,52],[0,.13,1.15,195,52],[.02,.48,-1.2,170,48]];for(let[p,x,M,_,w]of f)g(m,p,x,M,_,w)}),s(Qt.ivy,m=>{let y=[];for(let f=0;f<=30;f++)y.push([.16*Math.sin(f*.42),f/30]);t.lineWidth=7,t.beginPath(),y.forEach((f,p)=>p?t.lineTo(...m(...f)):t.moveTo(...m(...f))),t.stroke();for(let f=0;f<26;f++){let p=y[Math.min(30,Math.floor(f*1.18))],x=f%2?1:-1,M=m(...p),_=46+n()*34;for(let w of[t,e])w.save(),w.translate(...M),w.rotate(x*(.75+n()*.7));t.beginPath(),t.moveTo(0,-_*.4),t.bezierCurveTo(-_*.25,-_*.12,-_*.92,-_*.18,-_*.8,-_*.82),t.bezierCurveTo(-_*.7,-_*1.28,-_*.22,-_*1.45,0,-_*1.85),t.bezierCurveTo(_*.22,-_*1.45,_*.7,-_*1.28,_*.8,-_*.82),t.bezierCurveTo(_*.92,-_*.18,_*.25,-_*.12,0,-_*.4),t.fill(),t.lineWidth=4,t.beginPath(),t.moveTo(0,0),t.lineTo(0,-_*.5),t.stroke(),e.lineWidth=4;for(let[w,S]of[[0,-1.7],[-.6,-.95],[.6,-.95]])e.beginPath(),e.moveTo(0,-_*.35),e.lineTo(w*_,S*_),e.stroke();for(let w of[t,e])w.restore()}}),[t.canvas,e.canvas]}function Mf(){let i=Bx().map(e=>{let n=new _i(e);return n.generateMipmaps=!0,n.minFilter=un,n}),t=oi(os*4,Ns*2,fn+`uniform sampler2D tS,tV; uniform vec2 px;
    float H(vec2 q){ return -.55*textureLod(tV,q,1.).r-.35*textureLod(tV,q,3.).r+.10*fbm(q,vec2(70.,70.),3,4.); }
    void main(){ float s=texture(tS,v).r; float l=H(v-vec2(px.x,0.)),r=H(v+vec2(px.x,0.)),d=H(v-vec2(0.,px.y)),u=H(v+vec2(0.,px.y)); vec2 n=vec2(l-r,d-u)*3.2;
      gl_FragColor=vec4(clamp(n*.5+.5,0.,1.),clamp(.85*textureLod(tV,v,.5).r+.15*(.5+fbm(v,vec2(40.),4,9.)),0.,1.),s); }`,{tS:{value:i[0]},tV:{value:i[1]},px:{value:new zt(1/(os*4),1/(Ns*2))}},{wrap:$e,aniso:8});return qn(()=>i.forEach(e=>e.dispose())),t}var wh=(i,t={})=>Sn({side:Ne,defines:t.a2c?{A2C:1}:{},opts:{alphaToCoverage:!!t.a2c},uniforms:{tLeaf:{value:i},uPush:ft.uPush,uLeafA:{value:new kt(...t.dark||[.022,.062,.014])},uLeafB:{value:new kt(...t.light||[.085,.155,.024])}},vs:$r+`uniform float uT; attribute vec4 aux; varying vec3 vP,vN; varying vec2 vU; varying vec4 vA;
  void main(){ vec4 l=vec4(position,1.); vec3 n=normal; float ph=aux.y*6.3; vA=aux;
    #ifdef USE_INSTANCING
    l=instanceMatrix*l; n=mat3(instanceMatrix)*n; ph+=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7; vA.y=fract(aux.y+instanceMatrix[3].x*1.37+instanceMatrix[3].z*2.11);
    #endif
    vec3 w=(modelMatrix*l).xyz; w=wind(w,aux.w,ph,uT); vP=w; vN=mat3(modelMatrix)*n; vU=uv; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,fs:Bn+`varying vec3 vP,vN; varying vec2 vU; varying vec4 vA; uniform sampler2D tLeaf; uniform vec3 uLeafA,uLeafB;
  void main(){
    vec4 f=texture(tLeaf,vU); float a=f.a;
    #ifdef A2C
    a=clamp((a-.45)/max(fwidth(a),.02)+.5,0.,1.); if(a<.02) discard;
    #else
    if(a<.45) discard;
    #endif
    Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 N=normalize(vN); float back=gl_FrontFacing?1.:-1.; N*=back;
    vec3 q0=dFdx(vP),q1=dFdy(vP); vec2 s0=dFdx(vU),s1=dFdy(vU); vec3 ca=cross(q1,N),cb=cross(N,q0); vec3 T=ca*s0.x+cb*s1.x,B=ca*s0.y+cb*s1.y; float im=max(dot(T,T),dot(B,B)); vec2 n=(f.rg*2.-1.)*.75*back; s.N=im<1e-14?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(im));
    float sp=texture(tNoise,vU*3.+vA.y).r, sp2=texture(tNoise,vU*9.+vA.y*3.).g; vec3 c=mix(uLeafA,uLeafB,clamp(vA.y*.75+.45*(sp-.5)+.1,0.,1.)); c=mix(c,c*1.7+vec3(.018,.025,.006),f.b*.75);
    float old=smoothstep(.80,.97,vA.y+.25*(sp2-.5)); c=mix(c,vec3(.19,.135,.030),old*.55); c*=.72+.56*sp; if(back<0.) c=c*1.25+.006;
    s.alb=c; s.metal=0.; s.rough=mix(.40,.62,sp2)+(back<0.?.15:0.); s.ao=vA.x; s.cav=mix(.5,1.,vA.x); s.trans=vec3(.34,.50,.055)*(.55+.75*vA.y)*(1.-.55*f.b)*(.6+.6*sp); s.trans=mix(s.trans,vec3(.40,.25,.04),old*.5);
    vec3 col=lightAll(s); // \uC816\uC740 \uC78E\uC774 \uD558\uB298\uC744 \uBE44\uCD98\uB2E4
    vec3 r=reflect(-s.V,s.N); float fr=.035+.26*pow(1.-max(dot(s.N,s.V),0.),5.); col+=uAmbUp*smoothstep(-.15,.95,r.y)*fr*1.5*vA.x*smoothstep(-1.6,.6,vP.z);
    gl_FragColor=vec4(fogged(col,vP),a);
  }`});function lo(i,t,e,n,s,r={}){let o=r.nx||4,l=r.ny||7,a=e.elements,c=t%4/4,u=1-(Math.floor(t/4)+1)/2,h=r.bend??.9,d=r.fold??.35,g=r.droop??.25,m=r.tone??.5,y=r.flex??1,f=r.flex0||0,p=[0],x=[0];for(let M=1;M<=l;M++){let _=h*(M-.5)/l;p.push(p[M-1]+Math.cos(_)*n/l),x.push(x[M-1]-Math.sin(_)*n/l)}i.grid(o,l,(M,_)=>{let w=Math.round(_*l),S=(M-.5)*s,v=Math.abs(M-.5)*2,T=(r.ripple||0)*Math.sin(_*17+m*20)*v*v*s,z=Math.abs(S)*d-v*v*g*s*.5+T,F=h*_,G=p[w]+Math.sin(F)*z,q=x[w]+Math.cos(F)*z;return[a[0]*S+a[4]*G+a[8]*q+a[12],a[1]*S+a[5]*G+a[9]*q+a[13],a[2]*S+a[6]*G+a[10]*q+a[14]]},{uv:(M,_)=>[c+(.02+M*.96)/4,u+(.01+_*.98)/2],aux:(M,_)=>[(r.ao0??.45)+(1-(r.ao0??.45))*Math.min(1,_*1.4+.1),m,0,f+y*_*_]})}var _f=[(Qt.banana+.5)/4,.75];function Eh(i,t,e,n,s=.3,r=.5){let o=i.n;i.tube(t,l=>e+(n-e)*l,{seg:5,tone:r,flex:l=>s*l*l,ao:l=>.35+.65*l});for(let l=o;l<i.n;l++)i.uv[l*2]=_f[0],i.uv[l*2+1]=_f[1]}function cr(i,t){let e=new Ft,n=jt(i);for(let s=0;s<t.n;s++){let r=s/t.n*Il*(t.turn||1)+n.r(-.35,.35),o=n.r(...t.lean),l=n.r(...t.stem),a=[],c=Math.cos(r),u=Math.sin(r);for(let p=0;p<=5;p++){let x=p/5,M=o*x*x;a.push([c*(l*Math.sin(M)*x+.03),l*x*Math.cos(M*.6),u*(l*Math.sin(M)*x+.03)])}let h=a[5],d=t.flex??1,g=n();l>.05&&Eh(e,a,t.sr||.012,(t.sr||.012)*.6,.35*d,g);let m=n.r(...t.L),y=n.r(...t.pitch),f=new Yt().makeTranslation(h[0],h[1],h[2]).multiply(new Yt().makeRotationY(Math.PI/2-r)).multiply(new Yt().makeRotationX(y)).multiply(new Yt().makeRotationY(n.r(-.35,.35)));lo(e,t.type,f,m,m*t.asp*n.r(.9,1.1),{bend:n.r(...t.bend||[.5,1]),fold:t.fold,droop:t.droop,tone:g,nx:t.nx,ny:t.ny,flex:d,flex0:.35*d,ripple:t.ripple,ao0:t.ao0})}return e.build()}function yf(i,t,e,n=1,s=[.34,.52]){let r=new Ft,o=jt(i);for(let l=0;l<t;l++){let a=o()*Il,c=Math.acos(1-o()*1.05),u=e*o.r(.55,1),h=Math.sin(c)*Math.cos(a)*u,d=Math.cos(c)*u*n,g=Math.sin(c)*Math.sin(a)*u,m=new Yt().makeTranslation(h,d,g).multiply(new Yt().makeRotationY(Math.PI/2-a+o.r(-.6,.6))).multiply(new Yt().makeRotationX(c*.9+o.r(-.3,.4))).multiply(new Yt().makeRotationY(o.r(-.8,.8))),y=o.r(...s);lo(r,Qt.spray,m,y,y*.85,{bend:o.r(.1,.7),fold:.2,droop:.2,tone:o(),nx:2,ny:3,flex:.9,flex0:.3,ao0:.35+.5*u/e})}return r.build()}function Sf(){return{taro:[1,2].map(i=>cr(i*11,{type:Qt.taro,n:8,lean:[.3,1],stem:[.45,1],L:[.42,.72],asp:.8,pitch:[1.25,2.1],bend:[.3,.8],fold:.28,droop:.35,nx:6,ny:8,ripple:.02})),monstera:[1,2].map(i=>cr(i*23,{type:Qt.monstera,n:9,lean:[.4,1.15],stem:[.35,.95],L:[.4,.66],asp:.88,pitch:[1.1,2],bend:[.3,.9],fold:.22,droop:.4,nx:6,ny:8})),fern:[1,2,3].map(i=>cr(i*37,{type:Qt.fern,n:13,turn:1,lean:[.1,.5],stem:[.02,.1],L:[.55,.95],asp:.36,pitch:[.15,.75],bend:[1,1.9],fold:.15,droop:.2,nx:2,ny:8,ao0:.2})),banana:[1,2].map(i=>cr(i*41,{type:Qt.banana,n:7,lean:[.1,.45],stem:[.5,1.2],L:[1.1,1.9],asp:.3,pitch:[.15,.7],bend:[.7,1.5],fold:.35,droop:.15,nx:4,ny:12,sr:.026,ripple:.03})),palm:[1,2].map(i=>cr(i*53,{type:Qt.palm,n:9,lean:[.1,.5],stem:[.3,.8],L:[.95,1.6],asp:.55,pitch:[.3,.95],bend:[.7,1.5],fold:.25,droop:.35,nx:4,ny:8})),herb:[1,2].map(i=>cr(i*61,{type:Qt.oval,n:12,lean:[.2,1.1],stem:[.04,.16],L:[.14,.27],asp:.55,pitch:[.6,1.5],bend:[.3,.9],nx:2,ny:4,sr:.005,ao0:.3})),bush:[1,2].map(i=>yf(i*71,34,.55,.9)),crown:[1,2].map(i=>yf(i*83,26,1,.45,[.8,1.2]))}}var Ds=Math.PI*2,Tn=(i,t,e)=>new K(i,t,e),hr=Tn(.66,.62,.36).normalize(),bf=i=>.1*Math.sin(i*.9),Zn=(i,t)=>{let e=Math.abs(i-bf(t)),n=ie(2.5,1.5,t)*ie(2.6,2,Math.abs(i));return-.5+.16*me(i*.5,2,t*.5,3)+.05*xl(i*2.1,5,t*2.1)+.42*ie(.8,3.6,e)*(1-n)+.5*ie(5,10,e)-.12*n};function zx(){let i=fn+`
  vec4 layer(vec2 uv, float n, float s){ // \uC78E \uD558\uB098\uD558\uB098\uB97C \uCE78\uB9C8\uB2E4 \uB358\uC838 \uB193\uB294\uB2E4: rgb \uC0C9, a \uB192\uC774
    vec4 best=vec4(0.); vec2 x=uv*n; ivec2 c=ivec2(floor(x)); vec2 f=fract(x);
    for(int k_=0,K=dyn(9);k_<K;k_++){ int i=k_%3-1,j=k_/3-1; vec3 h=h3(wrapi(c+ivec2(i,j),ivec2(int(n))),s), g=h3(wrapi(c+ivec2(i,j),ivec2(int(n))),s+5.); vec2 p=f-vec2(i,j)-.5-(h.xy-.5)*.9; float a=h.z*6.2832; p=mat2(cos(a),-sin(a),sin(a),cos(a))*p; p/=.42+.38*g.x; p.y+=p.x*p.x*.5*(g.y-.5); float w=.30*(1.-.45*g.z); float q=1.-abs(p.x)*1.15; float e=w*sqrt(max(q,0.))*smoothstep(0.,.35,q)-abs(p.y); if(e>0.){ float hh=.35+.65*g.z+.16*smoothstep(0.,.07,abs(p.y))*smoothstep(0.,.05,e)+.12*p.x; if(hh>best.a){ vec3 k=mix(vec3(.20,.105,.040),vec3(.37,.235,.085),g.x); k=mix(k,vec3(.13,.070,.036),step(.62,g.y)); k=mix(k,vec3(.16,.19,.045),step(.90,g.z)); k*=.70+.4*smoothstep(0.,.05,abs(p.y))+.15*pn(p*14.,vec2(64.),s); best=vec4(k*(.55+.45*smoothstep(0.,.05,e)),hh); } } }
    return best; }
  vec4 L(vec2 u){ vec3 soil=mix(vec3(.055,.038,.022),vec3(.115,.080,.045),.5+.5*fbm(u,vec2(20.),4,2.)); vec4 r=vec4(soil,.12+.12*fbm(u,vec2(30.),4,6.)); for(int i=0,I=dyn(5);i<I;i++){ vec4 l=layer(u+vec2(.13,.37)*float(i),float(9+i*3),float(i)*11.+3.); l.a*=.8; if(l.a>r.a-.10) r=vec4(l.rgb,max(l.a,r.a)); } return r; }
  `,t=Re(1024,1024,{wrapS:Dn,wrapT:Dn}),e=ts(i+"void main(){ gl_FragColor=L(v); }"),n={value:t.texture};qn(()=>e.run(t));let s=oi(1024,1024,"uniform sampler2D tR; void main(){ gl_FragColor=texture(tR,v); }",{tR:n}),r=oi(1024,1024,"uniform sampler2D tR; float a(vec2 q){ return texture(tR,q).a; } void main(){ vec2 e=vec2(1./1024.,0.); gl_FragColor=vec4(clamp(vec2(a(v-e)-a(v+e),a(v-e.yx)-a(v+e.yx))*1.6+.5,0.,1.),0.,1.); }",{tR:n});return qn(()=>t.dispose()),Sn({vs:"attribute vec4 aux; varying vec3 vP,vN; varying vec4 vA; void main(){ vA=aux; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }",fs:Bn+"varying vec3 vP,vN; varying vec4 vA; uniform sampler2D tC,tN; void main(){ vec2 u=vP.xz*.52; vec4 c=texture(tC,u); vec2 n=texture(tN,u).rg*2.-1.; vec4 m=texture(tMacro,vP.xz*.31); Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 N=normalize(vN); s.N=normalize(N+vec3(n.x,0.,n.y)*1.3); float mk=smoothstep(.56,.66,m.r+.10*(.5-c.a)); vec4 f=texture(tStone,vP.xz*2.4); s.alb=mix(c.rgb*(.75+.5*m.b),mix(vec3(.028,.050,.010),vec3(.10,.150,.026),f.z),mk*.85); s.rough=mix(.72,1.,mk); s.metal=0.; s.trans=vec3(0.); s.ao=vA.x*mix(.45,1.,c.a); s.cav=mix(.4,1.,c.a); gl_FragColor=vec4(fogged(lightAll(s),vP),1.); }",uniforms:{tC:{value:s},tN:{value:r}}})}function Tf(i,t,e,n,s){let r=new Ue;i.add(r);let o=[],l=jt(2024),a=bn(.085,.72,0,-.4),c=Ss(.05,{color:[.2,.165,.12]}),u=Ss(0,{color:[.13,.115,.065]}),h=wh(t,{a2c:s}),d=wh(t,{a2c:s,dark:[.016,.05,.014],light:[.06,.125,.022]}),g=(b,R,C={})=>{let P=new Nt(b.isBufferGeometry?b:b.build(),R);return r.add(P),C.cast!==!1&&o.push([P,C.leaf]),P};{let b=new Ft,R=jt(510),C=Q=>(Z,et,at)=>[Z,et,Q+at],P={rnd:R,h:[.34,.52],w:[.6,1.15],res:.17,b:.04,D:.22,push:.045,breakage:.45,bump:.02};for(let Q of[-1,1]){let Z=(ot,Et)=>Q>0?[ot,Et]:[-Et,-ot];b.bricks(...Z(1.72,6.3),.1,3.9,C(0),P),b.bricks(...Z(1.98,6.4),-.7,.16,C(.36),{...P,moss:.1,h:[.36,.46]});for(let ot of[[2.72,3.28],[5.25,5.8]])b.bricks(...Z(...ot),.12,3.9,C(.2),{...P,w:[.56,.56],h:[.42,.6]});let et=-.1;for(let ot of[.66,.62,.7,.67]){let[Et,Rt]=Z(1.06,1.74);{let[St,Zt]=Z(1.43,2.1);b.block([(St+Zt)/2,et+ot/2,-.76],[.66,ot-.02,.5],{rnd:R,res:.16,r:.03,front:3,aoK:1.5,breakage:.4})}b.block([(Et+Rt)/2+R.r(-.01,.01),et+ot/2,-.08],[.68,ot-.02,.86],{rnd:R,res:.13,r:.035,front:3,aoK:2,breakage:.7,breakSize:1.4,bump:.016}),et+=ot}let at=1.95;for(;at<6.4;){let ot=R.r(.7,1.2),[Et,Rt]=Z(at,at+ot);R()>.08&&b.block([(Et+Rt)/2,4.08,0],[ot-.02,.36,.82],{rnd:R,res:.16,r:.04,front:3,aoK:2.2,breakage:.8,breakSize:1.6,moss:.08,rot:ze(0,0,0,R.r(-.02,.02),R.r(-.02,.02),R.r(-.03,.03))}),at+=ot}b.bricks(...Z(.98,1.98),3.1,4.4,C(.1),P)}b.block([0,2.9,-.76],[3.4,.5,.52],{rnd:R,res:.2,r:.03,front:3,aoK:2}),b.block([0,2.82,-.04],[3.95,.54,.94],{rnd:R,res:.15,r:.04,front:3,aoK:1.6,breakage:1,breakSize:2,bump:.02}),b.block([0,3.76,-.04],[1.96,1.32,.66],{rnd:R,res:.16,r:.05,front:3,aoK:2,breakage:1,breakSize:2}),b.bricks(-5.2,5.2,4.25,6.3,C(-.55),P);for(let Q=-5.3;Q<5.3;){let Z=R.r(.7,1.3);R()>.14&&b.block([Q+Z/2,6.45,-.6],[Z-.02,.34,.9],{rnd:R,res:.2,r:.04,front:3,aoK:2,breakage:1,breakSize:2,moss:.1,rot:ze(0,0,0,0,0,R.r(-.04,.04))}),Q+=Z}b.bricks(-3.4,3.4,6.5,8.2,C(-1.25),P),[[1.66,-.3],[1.18,-.15],[.7,0]].forEach(([Q,Z],et)=>{let at=-2.05+et*.05;for(;at<2;){let ot=Math.min(2.05-et*.05-at,R.r(.8,1.4));if(b.block([at+ot/2,Z-.14,Q-.35],[ot-.02,.29,.78],{rnd:R,res:.13,r:.035,front:2,aoK:5,breakage:.9,breakSize:1.7,moss:.07,skip:"y",rot:ze(0,0,0,R.r(-.02,.02),R.r(-.015,.015),R.r(-.02,.02))}),at+=ot,2-at<.3)break}});for(let Q=.28;Q>-1;Q-=.64)for(let Z of[-.7,0,.7])b.block([Z,-.1,Q-.32],[.69,.2,.63],{rnd:R,res:.16,r:.03,front:2,aoK:10,skip:"y",moss:.04});g(b,a).userData.keep=1;let U=new Ft;for(let Q of[-1,1])U.grid(1,1,(Z,et)=>[Q*(1.7+Z*5),-1+et*9.4,-.24],{aux:()=>[.05,.5,0,0],flip:Q<0});U.grid(1,1,(Q,Z)=>[-6+Q*12,3.3+Z*5,-.9],{aux:()=>[.05,.5,0,0]}),g(U,a);let O=Bi(lr(2e3,262,5,!0),[3.7,.485],.045,{seed:23,ra:.016,rb:.009,ero:.9}),D=new Nt(Yn(3.7,.485,170,22),Xn(O,[3.7,.485],.045,.02,.95,{floorY:-3}));D.position.set(0,2.82,.435),r.add(D);let H=new Es(1024,1024);ro(H,512,512,205,{rays:20,r1:420}),Oi(H.A,512,512,462,34),H.A.lineWidth=46,H.A.strokeRect(24,24,976,976);let J=new Nt(Yn(1.24,1.24,84,84),Xn(Bi(H,[1.24,1.24],.09,{seed:44,ra:.03,rb:.016,ero:.9}),[1.24,1.24],.09,0,.95,{floorY:-3}));J.position.set(0,3.76,.295),r.add(J);for(let Q of[-1,1]){let Z=new Nt(Yn(De.w,De.h,48,52),Xn(e[Q<0?0:1],[De.w,De.h],De.depth,.04,1,{floorY:-3,uv:Q<0?[0,0,1,1]:[1,0,-1,1]}));Z.position.set(Q*4.25,1.75,.05),r.add(Z)}}let m=new Ft;{let b=jt(88),R=(P,U,O,D,H,J,Q,Z)=>{let et=new Ft,at=[[D-.05,0],[D-.012,.012],[D,.045]],ot=Math.max(3,Math.round(H/.12));for(let St=1;St<ot;St++)at.push([D,.045+(H-.09)*St/ot]);at.push([D,H-.045],[D-.012,H-.012],[D-.05,H],[D*.5,H+.012],[0,H+.016]),at.unshift([0,0]);let Et=[b.r(-.6,.6),b.r(-.6,.6)],Rt=b();et.lathe(at,{seg:36,flute:[16,.05],rough:.035,seed:Q,post:Z?(St,Zt,Xt)=>[St,Math.min(Zt,H-.28+Et[0]*St+Et[1]*Xt+me(St*5+Q,1,Xt*5,3)*.35),Xt]:null,aux:(St,Zt,Xt)=>[Math.min(1,.25+Math.min(Math.abs(Xt[1]),Math.abs(Xt[1]-H))*18),Rt,.07,0]}),m.add(et.build(),ze(P,U,O,...J))},C=(P,U,O,D)=>{let H=Zn(P,U)-.05;m.block([P,H+.14,U],[.98,.34,.98],{rnd:b,res:.14,r:.04,front:2,aoK:3,breakage:1,breakSize:1.6,moss:.08}),H+=.3,O.forEach((J,Q)=>{R(P+b.r(-.02,.02),H,U+b.r(-.02,.02),.33-Q*.008,J,[0,b()*3,0],Q*7+P,D&&Q===O.length-1),H+=J})};C(-2.35,2.15,[.72,.66,.75,.7,.62],!0),C(2.45,2.2,[.7,.64],!0),R(3.3,Zn(3.3,3.2)+.3,3.45,.31,1.35,[1.5,1.05,0],31,!0),R(1.75,Zn(1.75,3.5)+.24,3.35,.3,.62,[1.45,-.5,.1],37,!1),R(-1.65,Zn(-1.65,3.6)+.2,3.9,.3,.55,[1.62,.7,0],41,!0);for(let[P,U,O,D]of[[-1.5,1.95,.5,.4],[-3.4,3.1,.62,1.1],[2,4.6,.42,.2],[-1.35,5.2,.36,.9],[3.9,2.4,.6,.6]])m.block([P,Zn(P,U)+O*.2,U],[O*1.5,O*.8,O],{rnd:b,res:.1,r:.05,chip:.12,breakage:1,breakSize:2,front:2,aoK:1.5,moss:.1,rot:ze(0,0,0,b.r(-.25,.25),D,b.r(-.3,.3))});g(m,a)}{let b=[],R=jt(99);for(let C=0;C<150;C++){let P=R.r(-3.6,3.6),U=R.r(.6,6.6),O=.03+.15*Math.pow(R(),3);Math.abs(P)<.5&&O>.1||b.push([P,Zn(P,U)+O*.25,U,O])}n(r,b,a,null,null,5)}{let b=new Ft;b.grid(110,90,(C,P)=>{let U=(C-.5)*2,O=Math.sign(U)*Math.pow(Math.abs(U),1.6)*14,D=9.5-P*12-Math.max(0,P-.75)*30;return[O,Zn(O,D),D]},{aux:(C,P,U)=>[.55+.45*ie(.5,1.6,Math.abs(U[0]))*.3+.3,.5,0,0]});let R=g(b,zx(),{cast:!1});R.renderOrder=2}let y=(b,R)=>{let C=Math.abs(b),P=.03;return R>6.6?P=-1.2:R>6.25?P=-.14:R>4.3?P=C<5.2?-.5:-1:R>3.88?P=C>1.95?.42:C<1?.3:.14:R>3.1?P=C<1?.3:C<1.98?.13:.03:R>2.52?P=C<1.98?.45:.03:C<1.75?P=.36:(C>2.7&&C<3.3||C>5.2&&C<5.85)&&(P=.23),R<.16&&C>1.95&&(P=.38),P},f=(b,R)=>{let C=0,P=0,U=-9;for(let O=-3;O<=3;O++){let D=y(b,R+O*.11),H=4-Math.abs(O);C+=D*H,P+=H,U=Math.max(U,Math.abs(O)<2?D:-9)}return Math.max(C/P,U)},p=new Ft,x=[];{let b=jt(321),R=(C,P,U,O,D,H)=>{let J=[],Q=[],Z=0,et=0,at=0,ot=0;for(let Et=0;Et<150;Et++)if(et){et++,ot+=.1,at=at*.9+.1*me(O,ot*1.3,5,2)*4,C+=at*.1,Math.abs(C)<.75&&(C=Math.sign(C)*.75);let Rt=et/(12+U*110);if(J.push([C,Zn(C,ot)+U*.45*(1-Rt*2.2)+.02,ot]),Q.push(.9*(1-Rt*.75)),Rt>1)break}else{ot=f(C,P)+U*.55,J.push([C,P,ot]),Q.push(1-Et/260),Z=Z*.8+.2*(me(O,P*.9,3,3)*D*4+H*(P>3.2?.55:.12)),P<3.6&&Math.abs(C)<1.5&&(Z+=Math.sign(C||H)*.35*(1.6-Math.abs(C))),P<2.55&&Math.abs(C)<1.22&&(C=Math.sign(C||H)*1.22);let Rt=Math.hypot(Z,1),St=.085+U*.2;C+=Z/Rt*St,P-=St/Rt,P<Zn(C,ot+.1)+U*.5&&(et=1,at=Z*.4+me(O,7,1,2)*1.5)}x.push(J),p.tube(J,(Et,Rt)=>U*(Q[Rt]||.3)*(1+.25*me(O,Et*9,2,2)),{seg:U>.05?9:5,rough:U>.05?.22:.1,seed:O,tone:b(),moss:U>.06?.03:-.02,ao:(Et,Rt,St)=>.45+.55*rn(St*.5+.6)})};for(let C=0;C<13;C++){let P=C/12;R(-3.3+P*4.4+b.r(-.2,.2),7.4,b.r(.075,.165)*(1-Math.abs(P-.45)*.5),C*3.7+1,.55,P<.5?-.5:.7)}for(let C=0;C<30;C++){let P=b.r(-4.8,4.2);R(P,b.r(4.6,7.2),b.r(.014,.042),C*5.3+90,1,b.sign()*.25)}p.grid(20,24,(C,P)=>{let U=-C*Ds,O=6.2+P*9,D=.42+.75*Math.exp(-P*9)*(.6+.4*Math.cos(U*5+1))+.05*me(Math.cos(U)*2,O,Math.sin(U)*2,2);return[-1.5+Math.cos(U)*D+.35*Math.sin(P*3),O,-.95+Math.sin(U)*D]},{wrapU:!0,uv:(C,P)=>[C*3,P*9],aux:()=>[.9,.4,.02,0]}),g(p,c)}let M=[[-4.7,2.6,.4],[5.3,1.6,.48],[-3.5,5.9,.2],[3.3,5.5,.22],[-7.2,.4,.5],[7.6,-.6,.55],[-6.2,5,.3],[6.4,4.4,.32],[-9.5,3,.45],[9.6,2.6,.5],[5.6,-5,.4],[-8.6,-4.4,.6],[10.5,-4.2,.6]];{let b=new Ft;M.forEach(([R,C,P],U)=>{let O=Zn(R,C)-.15,D=4+U%3;b.grid(18,22,(H,J)=>{let Q=-H*Ds,Z=J*J*12,et=Math.exp(-Z*1.15),at=P*(1-J*.35)+P*1.5*et*Math.pow(Math.abs(Math.cos(Q*D/2+U)),2.2)+.06*me(Math.cos(Q)*2+U,Z*.7,Math.sin(Q)*2,3);return[R+Math.cos(Q)*at+.5*me(U*3,Z*.15,1,2)*J*3,O+Z,C+Math.sin(Q)*at+.5*me(U*3,Z*.15,8,2)*J*3]},{wrapU:!0,uv:(H,J)=>[H*P*7,J*J*12],aux:(H,J,Q)=>[.45+.55*rn((Q[1]-O)*1.5),U*.37%1,.06*Math.exp(-(Q[1]-O)*.5),0]})}),g(b,c)}let _=new Ft,w=[];{let b=jt(654),R=(C,P,U,O,D,H=.25)=>{let J=[],Q=Math.max(8,Math.round(O/.16)),Z=b()*90;for(let et=0;et<=Q;et++){let at=et/Q;J.push([C+me(Z,at*O*.5,1,2)*H*2*at,U-at*O,P+me(Z,at*O*.5,7,2)*H*2*at])}_.tube(J,et=>D*(1-.55*et),{seg:5,tone:b(),flex:et=>.9*et*et}),J.forEach((et,at)=>{at>1&&b()<.5&&w.push([et,.9*(at/Q)**2,b()])})};for(let C=0;C<15;C++){let P=-1.45+C*.207+b.r(-.06,.06);R(P,.5+b.r(-.03,.1),3.05,Math.abs(P)<.45?b.r(.5,1.05):b.r(.8,2.1),b.r(.005,.011),.14)}for(let C=0;C<26;C++)R(b.sign()*b.r(1.9,5),b.r(.35,.62),b.r(3.9,4.3),b.r(.8,2.6),b.r(.005,.012),.12);for(let[C,P,U]of[[-.95,4.35,3.3],[.82,3.65,3.1],[-.62,2.95,2.7],[1.25,4.95,3.5],[-1.5,5.5,3.6],[.55,2.35,2.4],[1.7,3,3.1],[-1.9,3.6,3.4],[.9,5.7,3.1]])R(C,P,5.2,U,b.r(.008,.016),.5);for(let[C,P,U,O]of[[[-4.7,5.6,2.6],[5.3,6.2,1.6],2,.045],[[-3.5,4.4,5.9],[3.3,4.9,5.5],1.3,.03],[[-4.7,4.2,2.7],[-1.9,6.4,.3],1.1,.035],[[5.3,4.7,1.6],[3.3,3.8,5.5],.9,.032],[[-6.2,5,5],[-3.5,3.6,5.9],.8,.028]]){let D=[];for(let H=0;H<=34;H++){let J=H/34;D.push([C[0]+(P[0]-C[0])*J,C[1]+(P[1]-C[1])*J-U*4*J*(1-J)+.1*me(J*9,C[0],1,2),C[2]+(P[2]-C[2])*J+.25*me(J*5,C[0],4,2)])}_.tube(D,H=>O*(.85+.3*me(H*12,3,1,2)),{seg:7,rough:.15,tone:b(),moss:.02});for(let H=3;H<32;H++)b()<.55&&w.push([D[H],.15,b()])}g(_,u)}let S=Sf(),v={},T=(b,R,C,P,U,O={})=>{let D=S[b],H=Math.floor(l()*D.length),J=b+H;(v[J]=v[J]||{geo:D[H],list:[],dark:O.dark}).list.push(ze(R,(O.y??Zn(R,C))-.02,C,O.rx||0,U,O.rz||0,P,P*(O.sy||1),P))};{let b=l,R=(P,U,O)=>Math.abs(P-bf(U))>O&&!(U<2&&Math.abs(P)<2)&&!(U<.9),C=(P,U,O,D,H,J,Q)=>{let Z=0,et=0;for(;Z<U&&et++<U*12;){let at=(b()*2-1)*O,ot=b.r(...D);R(at,ot,J)&&(T(P,at,ot,b.r(...H),b()*Ds,Q),Z++)}};C("fern",76,4.6,[.9,8.8],[.55,1.05],.62),C("herb",130,3.6,[.9,8.4],[.7,1.5],.34),C("taro",36,4.6,[1.2,8.6],[.75,1.3],.95),C("monstera",32,4.8,[1.2,8.6],[.8,1.4],1.05),C("banana",15,6.6,[.9,7],[.9,1.45],1.9),C("palm",13,6.6,[.9,7.2],[.9,1.5],1.8),C("bush",44,8.5,[.9,7.6],[.9,2],2.2);for(let[P,U,O,D,H]of[["fern",-2.5,4.3,.15,.7],["fern",1.7,4.45,.1,.6],["fern",-4.4,4.28,.2,.8],["fern",3.9,4.28,.2,.75],["herb",.7,4.43,.1,1.2],["herb",-1.2,3.12,.3,1],["herb",1.55,3.12,.28,1.1],["fern",-2.35,3.25,2.15,.62],["herb",2.45,1.5,2.2,1.3],["bush",2.9,6.5,-.7,1.1],["bush",-3.9,6.4,-.7,1.3],["fern",.6,6.6,-.5,.9],["bush",4.6,4.3,-.2,.9],["herb",-3.2,.2,.42,1.2],["herb",2.5,.18,.42,1],["fern",4.3,.18,.5,.6]])T(P,U,D,H,b()*Ds,{y:O});for(let P=0;P<88;P++){let U=b()*Ds,O=b.r(1.5,9.5),D=Math.cos(U)*O,H=3+Math.sin(U)*O*.8,J=b.r(4.8,8.2)+(H<.5?3:0);D>.5&&D<7&&J>4&&b()<.35||T("crown",D,H,b.r(.8,1.7),b()*Ds,{y:J,rx:Math.PI*b.r(.85,1.15),dark:!0})}for(let P=0;P<130;P++){let U=b.r(-.25,Math.PI+.25),O=b.r(8.5,17),D=Math.cos(U)*O,H=1-Math.sin(U)*O*.8+2.5;Math.abs(D)<5.8&&H>-30&&H>-11||T("crown",D,H,b.r(1.2,2.6),b()*Ds,{y:b.r(.2,9.5),rx:b.r(-.5,.5),dark:!0})}}for(let b in v){let R=v[b],C=new En(R.geo,R.dark?d:h,R.list.length);R.list.forEach((P,U)=>C.setMatrixAt(U,P)),C.computeBoundingSphere(),C.frustumCulled=!1,r.add(C),R.dark||o.push([C,!0])}{let b=jt(777),R=new Ft,C=(P,U,O,D,H,J)=>{let Q=J||Tn(b.r(-.6,.6),b.r(-1,.1),b.r(0,.4)).normalize(),Z=U.clone().addScaledVector(Q,-U.dot(Q)).normalize(),et=Tn().crossVectors(Q,Z),at=new Yt().makeBasis(et,Q,Z).setPosition(P[0],P[1],P[2]);lo(R,Qt.ivy,at,O,O*.5,{nx:2,ny:3,bend:b.r(-.2,.5),fold:.1,droop:.15,tone:D,flex:H*.5,flex0:H,ao0:.7})};for(let[P,U,O]of w)C(P,Tn(b.r(-.5,.5),.3,1).normalize(),b.r(.14,.34),O,U);for(let P of x)for(let U=4;U<P.length-3;U+=1)b()<.16&&C([P[U][0]+b.r(-.06,.06),P[U][1],P[U][2]+.05],Tn(b.r(-.3,.3),.25,1).normalize(),b.r(.16,.36),b(),.05);for(let P=0;P<420;P++){let U=b.sign(),O=Math.pow(b(),1.4)*4.2,D=U*(1.85+Math.pow(b(),.8)*4.2);xl(D*.8,O*.7,3)<.02||C([D,O,y(D,O)+.05],Tn(b.r(-.3,.3),.2,1).normalize(),b.r(.16,.34),b(),.06,Tn(b.r(-.7,.7),b.r(-.9,.9),.1).normalize())}g(R,h,{leaf:!0})}{let b=new Ft,R=jt(1357),C=U=>{let O=0,D=4.2;for(let H=0;H<24;H++){let J=(O+D)/2;io(J,[])[2]>U?O=J:D=J}return io(O,[])},P=[[Qt.monstera,6.72,-.84,.1,[.85,.05,.15],.64,.9],[Qt.banana,6.62,.7,.66,[-.8,-.35,.2],1,.3],[Qt.taro,6.45,.7,-.62,[-.45,.75,.15],.6,.82],[Qt.fern,6.35,-.62,-.74,[.35,.85,.15],.74,.38],[Qt.palm,6.15,-.45,.95,[.3,-.8,.1],.92,.5],[Qt.monstera,6.02,.98,.06,[-.8,.05,.15],.66,.9],[Qt.taro,5.62,-.86,.3,[.85,-.25,.1],.62,.82],[Qt.monstera,5.45,.92,-.16,[-.8,.2,.1],.62,.9],[Qt.banana,5.3,.55,.72,[-.75,-.42,.2],1.05,.3],[Qt.fern,5.35,-.52,-.72,[.35,.85,.15],.72,.38],[Qt.monstera,4.95,-.88,-.06,[.85,.15,.2],.66,.9],[Qt.taro,4.8,.92,.34,[-.85,-.3,.15],.66,.82],[Qt.palm,4.6,-.5,.95,[.35,-.8,.1],.95,.5],[Qt.taro,4.55,.45,-.85,[-.25,.85,.1],.6,.8],[Qt.banana,4.25,-1.05,.55,[.85,-.3,.25],1.1,.28],[Qt.monstera,4.05,.95,0,[-.8,.1,.25],.68,.9],[Qt.fern,3.95,.66,-.8,[-.35,.85,.2],.74,.38],[Qt.fern,3.8,-.7,-.72,[.3,.8,.25],.74,.38],[Qt.taro,3.55,-.98,.22,[.8,-.1,.25],.62,.82],[Qt.palm,3.35,.72,.95,[-.45,-.75,.15],.95,.5],[Qt.monstera,3.05,1.02,-.2,[-.8,.3,.2],.62,.9],[Qt.taro,2.85,-.95,-.35,[.75,.45,.2],.58,.82],[Qt.banana,2.6,1.15,.6,[-.85,-.3,.2],.95,.3],[Qt.fern,2.45,-.78,-.7,[.4,.75,.15],.62,.38]];for(let[U,O,D,H,J,Q,Z]of P){let et=C(O),at=Tn(et[0]+D,et[1]+H,O),ot=Tn(...J).normalize(),Et=Tn(R.r(-.3,.3),1,.9).normalize(),Rt=Et.addScaledVector(ot,-Et.dot(ot)).normalize(),St=Tn().crossVectors(ot,Rt),Zt=new Yt().makeBasis(St,ot,Rt).setPosition(at),Xt=R.r(.25,.85);lo(b,U,Zt,Q,Q*Z,{nx:8,ny:14,bend:R.r(.5,1.1),fold:.25,droop:.35,tone:Xt,flex:.9,flex0:.25,ripple:.02,ao0:.55});let de=Tn(et[0]+D*1.35,H>.6?et[1]+1.6:Zn(et[0]+D*1.35,O),O-.1),le=[];for(let Ut=0;Ut<=8;Ut++){let se=Ut/8,ve=se*se*(3-2*se);le.push([de.x+(at.x-de.x)*(se*.4+ve*.6),de.y+(at.y-de.y)*Math.pow(se,.8),de.z+(at.z-de.z)*se])}Eh(b,le,.014,.008,.25,Xt)}g(b,d,{leaf:!0,cast:!1})}{let b=new Nt(new Dr(60,24,16),Sn({side:Qe,vs:"varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fs:Bn+"varying vec3 vP; void main(){ vec3 rd=normalize(vP-uCam); float s=pow(sat(dot(rd,uSunDir)*.5+.5),3.); vec3 c=mix(uFogC0,uFogC1,s)*(.55+.45*smoothstep(-.25,.45,rd.y)); c*=1.+1.6*smoothstep(.15,.9,rd.y); gl_FragColor=vec4(c,1.); }"}));b.frustumCulled=!1,b.renderOrder=9,r.add(b)}let z=3072,F=new Xe(z,z,Oe);F.compareFunction=si,F.minFilter=F.magFilter=_e;let G=new Le(z,z,{depthTexture:F}),q=new Ki(-6.5,6.5,6,-5,1,34),N=Tn(0,2.4,2.6);q.position.copy(N).addScaledVector(hr,17),q.lookAt(N),q.updateMatrixWorld(!0),q.updateProjectionMatrix();let I=new Yt().makeScale(.5,.5,.5).setPosition(.5,.5,.5).multiply(q.projectionMatrix).multiply(q.matrixWorldInverse);{let b=new Nt(new qi(5.6,6.4,14),new Ie({side:Qe,vertexShader:"void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"void main(){ gl_FragColor=vec4(0.,0.,0.,1.); }"}));b.position.set(0,2.4,-7.9),b.userData.keep=1,r.add(b)}let k=Tn(0,0,1).addScaledVector(hr,-hr.z).normalize(),X=Tn().crossVectors(hr,k),V=1/7.5;return{set(b){r.visible=b<5.8;let R=b<4.8;for(let C of r.children)C.visible=R||!!C.userData.keep},group:r,sun:{tex:F,mat:I},gobo:{x:[k.x*V,k.y*V,k.z*V,.13],y:[X.x*V,X.y*V,X.z*V,.41]},bakeSun(){let b=new je,R=to(),C=to({leaf:t});r.updateMatrixWorld(!0);for(let[P,U]of o){let O=P.isInstancedMesh?new En(P.geometry,U?C:R,P.count):new Nt(P.geometry,U?C:R);P.isInstancedMesh&&(O.instanceMatrix=P.instanceMatrix),O.matrixAutoUpdate=!1,O.matrix.copy(P.matrixWorld),O.matrixWorld.copy(P.matrixWorld),O.frustumCulled=!1,b.add(O)}b.matrixWorldAutoUpdate=!1,pe.gl.setRenderTarget(G),pe.gl.clear(!0,!0,!1),pe.gl.render(b,q)}}}var kx=[.285,.38,.295],Hx=[.9,.95,.665],Nl=class{constructor(){this.cam=new gn(40,16/9,.04,80),this.scene=new je,this.Q={msaa:4,ao:!0,dof:!0,shadows:6}}async build(t){let{scene:e}=this;await t(.04),zd(),this.gobo=kd(),ft.tGobo.value=this.gobo.canopy;let n=new Xe(4,4,Oe);n.compareFunction=si,n.minFilter=n.magFilter=_e;let s=new Le(4,4,{depthTexture:n});pe.gl.setRenderTarget(s),pe.gl.clear(!0,!0,!1),ft.tSunSh.value=n,this.torches=new bl,this.torches.cam=this.cam,await t(.12),this.corridor=cf(e,this.torches),await t(.34);let r=ff();this.hall=df(e,this.torches,r,this.corridor.arts),await t(.5),this.treasure=xf(this.hall,this.torches),this.hall.bakeSun(),this.holeGobo=this.hall.gobo(),await t(.62);let o=Mf();await t(.68),this.jungle=Tf(e,o,this.corridor.arts,r,!0),this.torches.build(),this.post=new vl,this.dust=new Pl,await t(.78)}async compile(){let t=pe.gl,e=new je,n=Ud.mesh.geometry;for(let r of[...Od(),...this.post.passes().map(o=>o.mat)])e.add(new Nt(n,r));t.setRenderTarget(this.post.t.main);let s=[this.scene,this.torches.casters,this.torches.fx,this.dust.scene,e].map(r=>t.compileAsync(r,this.cam));for(let r of this.dust.mats){let o=new je;o.add(new Nt(this.dust.geo,r)),s.push(t.compileAsync(o,this.cam))}await Promise.all(s),Bd(),this.jungle.bakeSun()}reflect(){this.setup(18),ft.uCam.value.set(ue[0],ue[1]+.12,ue[2]),this.treasure.capture(this.scene)}setup(t){let{cam:e,corridor:n,hall:s,jungle:r,torches:o,post:l,gobo:a,holeGobo:c,Q:u}=this,h=ef(t);ft.uT.value=t,e.position.set(...h.p),e.up.set(0,1,0),e.lookAt(Ll.set(...h.aim)),e.rotateY(h.shake.yaw),e.rotateX(h.shake.pitch),e.rotateZ(h.shake.roll),e.fov=2*Math.atan(Math.tan(h.fov*Math.PI/360)*9/16)*180/Math.PI,e.updateProjectionMatrix(),e.updateMatrixWorld(!0),ft.uCam.value.copy(e.position),ft.uDoorZ.value=h.doorZ,n.set(h),ft.uPortal.value.set(.862*(1-Math.cos(h.open*1.42)),0,0,ie(.001,.02,h.open));let d=t>11.4,g=h.doorZ-ke.doorZ;if(s.group.visible=d,s.group.position.z=g,n.group.visible=t<15,d){let p=10.5*h.beam;ft.uSunDir.value.copy(zn),ft.uSunCol.value.setRGB(.78*p,.92*p,1.06*p),ft.tGobo.value=a.hole,ft.uGoboX.value.set(c.x[0],c.x[1],c.x[2],c.x[3]-c.x[2]*g),ft.uGoboY.value.set(c.y[0],c.y[1],c.y[2],c.y[3]-c.y[2]*g),ft.tSunSh.value=s.sun.tex,ft.uSunMat.value.copy(s.sun.mat).multiply(Gx.makeTranslation(0,0,-g)),ft.uBounce.value.set(ue[0],ue[1]+.1,ue[2]+g,2.3*h.beam),ft.uBounceCol.value.setRGB(.55,.72,.92)}else ft.uSunCol.value.setRGB(0,0,0),ft.uBounce.value.w=0;{let p=ie(10.2,11.8,t);ft.uInAmb.value.setRGB(en(.014,.008,p),en(.029,.013,p),en(.047,.021,p))}let m=t<7,y=1-ie(4.2,6.2,t);if(ft.uSunIn.value=m?-.75:-1e3,r.set(t),ft.uPush.value.set(h.p[0],h.p[1],h.p[2]-.22,.95),m){let p=26*y,x=r.gobo,M=.006*Math.sin(t*.7);ft.uSunDir.value.copy(hr),ft.uSunCol.value.setRGB(1*p,.93*p,.66*p),ft.tGobo.value=a.canopy,ft.uGoboX.value.set(x.x[0],x.x[1],x.x[2],x.x[3]+M),ft.uGoboY.value.set(x.y[0],x.y[1],x.y[2],x.y[3]+M*.7),ft.tSunSh.value=r.sun.tex,ft.uSunMat.value.copy(r.sun.mat),ft.uAmbUp.value.setRGB(.5,.62,.47).multiplyScalar(1.15*y),ft.uAmbDn.value.setRGB(.13,.17,.09).multiplyScalar(y),ft.uFogC0.value.setRGB(...kx),ft.uFogC1.value.setRGB(...Hx)}ft.uFog.value.set(m?.05*y:0,.22,-.3,0);let f=t>12.9;return o.update(t,h.p,{dir:[0,-1],hall:f,hallK:ie(13,13.9,t),past:n.group,pastK:1-ie(13.2,13.8,t),slim:ie(12.1,12.85,t)},u.shadows),o.renderShadows(f?"h":"c"),l.volU.uVol.value.set(.0011,m?.055*y*(1-.8*ie(2,3.9,t)):0,m?.03*y*(1-.5*ie(2.4,4,t)):0,0),l.volU.uSunCol.value.set(ft.uSunCol.value.r,ft.uSunCol.value.g,ft.uSunCol.value.b),l.volU.uBeamO.value.set(ue[0],ue[1],ue[2]+g),l.volU.uBeam.value.set(1.75,8.7,0,d?.0105*(1-.72*ie(15.2,16.8,t)):0),h}frame(t,e=null){let{cam:n,post:s,torches:r,dust:o}=this,l=this.setup(t),a=s.final.u,c=ie(4.2,5.5,t);return Ll.set(...ue).project(n),a.uGlint.value.set(t>12?Ll.x*.5+.5:.5,t>12?Ll.y*.5+.5:.55),a.uGrade.value.set(en(1.15+1.5*ie(2.6,4,t),.56,ie(4.05,5.3,t)),1,en(1.06,1.11,c),0),a.uTintS.value.set(en(.98,.93,c),1,en(1.05,1.1,c)),a.uTintH.value.set(1.02,1,.97),s.render(this.scene,n,l,{dofK:en(2.1,1,ie(3,4.2,t)),clear:0,vol:t>13.7?"beam":l.open>.001?"portal":t<6.3?"jungle":"inside",fx:(u,h)=>r.renderFx(u,h),dust:(u,h,d)=>o.render(u,h,d,n,t,l.doorZ-ke.doorZ),out:e}),l}},Ll=new K,Gx=new Yt;var Dl=[{end:4.7,probe:[1.3,2.9]},{end:12.6,probe:[5.3,9.5]},{end:20,probe:[13.2,17.6]}],Ah=11,ur=.42,Fl=class{constructor(t,e,n){this.w=t,this.canvas=e,this.stage=n,this.t=0,this.playing=!1,this.scale=[1,1,1],this.zone=-1,this.loops=0,this.stat=Dl.map(()=>({n:0,slow:0})),this.fps=60,this.dts=[],this.hits=[],this.onFrame=null}layout(){let t=this.stage.getBoundingClientRect(),e=Math.min(window.devicePixelRatio||1,2),n=Math.round(Math.min(2560,Math.max(320,t.width*e))/16)*16;return n===this.W?!1:(this.W=n,this.H=n*9/16,pe.gl.setPixelRatio(1),pe.gl.setSize(this.W,this.H,!1),this.zone=-1,!0)}dims(t){let e=Math.round(this.W*this.scale[t]/16)*16;return[e,e*9/16]}use(t){if(t===this.zone)return;this.zone=t;let[e,n]=this.dims(t);this.w.post.size(e,n,this.w.Q)}prepare(){let{post:t,Q:e}=this.w,n=[0,1,2].map(s=>t.size(...this.dims(s),e));t.keep(n),this.zone=-1}zoneOf(t){return t<Dl[0].end?0:t<Dl[1].end?1:2}draw(t){return this.use(this.zoneOf(t)),this.w.frame(t)}sync(){let t=pe.gl.getContext();t.readPixels(0,0,1,1,t.RGBA,t.UNSIGNED_BYTE,this.px=this.px||new Uint8Array(4))}glance(){this.scale=[.25,.25,.25],this.zone=-1,this.draw(1.3),this.sync();let t=performance.now();this.draw(1.4),this.sync(),this.slow=performance.now()-t>60,this.scale=this.slow?[ur,ur,ur]:[1,1,1],this.zone=-1,this.slow&&Object.assign(this.w.Q,{msaa:2,shadows:2})}async calibrate(t){if(this.slow)return;let e=()=>this.sync(),n=async(r,o,l)=>{this.scale[r]=o,this.zone=-1;let a=0;for(let c of Dl[r].probe){for(let h=0;h<3;h++)this.draw(c+h*.01);e();let u=performance.now();for(let h=0;h<l;h++)this.draw(c+h*.01);e(),a=Math.max(a,(performance.now()-u)/l),await t()}return a},s=async()=>{for(let r=0;r<3;r++){let o=await n(r,.5,5),l=1;if(o>Ah)l=.5*Math.sqrt(Math.max(.05,(Ah-.3*o)/(.7*o)));else if(o>2.2){let a=await n(r,.75,5),c=Math.max(.5,(a-o)/.3125),u=Math.max(0,o-.25*c);l=Math.sqrt(Math.max(.05,(Ah-u)/c))}this.scale[r]=rn(Math.floor(l*20)/20,ur,1)}};for(let r=0,o=performance.now();r<24&&performance.now()-o<700;r++)this.scale=[.5,.5,.5],this.draw(1+r*.05),e();await t(),await s(),Math.min(...this.scale)*this.W<1e3&&(Object.assign(this.w.Q,{msaa:2,shadows:3}),await s()),this.prepare()}start(t=0){this.t=t,this.playing=!0,this.last=0,this.raf=requestAnimationFrame(e=>this.tick(e))}seek(t){this.t=(t%20+20)%20,this.still=!0}toggle(){this.playing=!this.playing,this.still=!0,this.dts.length=0}tick(t){this.raf=requestAnimationFrame(s=>this.tick(s));let e=this.last?t-this.last:0;if(this.last=t,this.playing&&e>0){this.dts.push(e),this.dts.length>15&&this.dts.shift();let s=[...this.dts].sort((u,h)=>u-h)[this.dts.length>>1],r=e>120&&e>s*3,o=this.hits;r&&(o.push(t),o.length>4&&o.shift());let l=o.length>3&&t-o[0]<5e3;this.debt=r?0:(this.debt||0)+e-s;let a=rn(this.debt*.12,-s*.25,s*.25);this.debt-=a,this.t+=(r?l?Math.min(e,1e3):16.7:s+a)/1e3,this.fps+=(1e3/s-this.fps)*.08;let c=this.stat[this.zoneOf(this.t%20)];r||(c.n++,e>20.5&&c.slow++),this.t>=20&&(this.t-=20,this.loops++,this.adapt())}if(!this.playing&&!this.still)return;this.still=!1;let n=this.draw(this.t);this.onFrame&&this.onFrame(n,this)}adapt(){let t=!1;this.stat.forEach((e,n)=>{e.n>60&&e.slow/e.n>.05&&this.scale[n]>ur&&(this.scale[n]=Math.max(ur,this.scale[n]*(e.slow/e.n>.4?.78:.9)),t=!0),e.n=e.slow=0}),t&&this.prepare()}};var Rh=i=>(Math.abs(i)<.005?0:i).toFixed(2),Ul=class{constructor(t,e){this.p=e,this.on=!1,this.n=0;let n=this.el=document.createElement("div");n.id="hud",n.hidden=!0;let s=[...ws.map(r=>r.at),...yl,...Ml,...Sl].filter(r=>r<20);n.innerHTML=`<div class="door" hidden><i></i><i></i></div>
      <dl><dt>\uC2DC\uAC01</dt><dd data-k="time"></dd><dt>\uAD6C\uAC04</dt><dd data-k="shot"></dd><dt>\uB80C\uC988</dt><dd data-k="lens"></dd><dt>\uCD08\uC810</dt><dd data-k="focus"></dd><dt>\uCE74\uBA54\uB77C</dt><dd data-k="pos"></dd><dt>\uB3CC\uBB38</dt><dd data-k="door"></dd><dt>\uC7AC\uC0DD</dt><dd data-k="fps"></dd></dl>
      <div class="line">${xh.map(r=>`<span>${r.name}</span>`).join("")}${s.map(r=>`<b style="left:${r/20*100}%"></b>`).join("")}<u></u></div>`,t.append(n),this.v={},n.querySelectorAll("[data-k]").forEach(r=>{this.v[r.dataset.k]=r}),this.head=n.querySelector("u"),this.door=n.querySelector(".door"),this.edges=this.door.children}toggle(t=!this.on){this.on=t,this.el.hidden=!t,this.p.still=!0}update(t,e){if(!this.on)return;let n=this.v;this.head.style.transform=`translateX(${t.t/20*this.el.clientWidth}px)`;let s=t.t>6&&t.t<12.9,r=1/(Math.tan(t.fov*Math.PI/360)*9/16*t.doorDist),o=.5-(2.5-t.p[1])*r/2,l=.5+t.p[1]*r/2;if(this.door.hidden=!s,s&&(this.edges[0].style.top=o*100+"%",this.edges[1].style.top=l*100+"%"),e.playing&&this.n++%4)return;let a=(h,d)=>{n[h].textContent!==d&&(n[h].textContent=d)};a("time",`${t.t.toFixed(2)}\uCD08 / ${20}\uCD08`),a("shot",`${t.shot.name}, ${t.shot.tech}`),a("lens",`${t.mm.toFixed(0)}mm, \uC218\uD3C9 \uC2DC\uC57C\uAC01 ${t.fov.toFixed(1)}\xB0, f/${t.focus.N.toFixed(1)}`),a("focus",`${t.focus.dist.toFixed(2)}m`),a("pos",`\uC88C\uC6B0 ${Rh(t.p[0])}  \uB192\uC774 ${Rh(t.p[1])}  \uAE4A\uC774 ${Rh(t.p[2])}m`),a("door",s?`\uD654\uBA74 \uB192\uC774\uC758 ${((l-o)*100).toFixed(1)}%, \uAC70\uB9AC ${t.doorDist.toFixed(2)}m`:"\uD654\uBA74 \uBC16");let[c,u]=e.dims(e.zoneOf(t.t));a("fps",e.playing?`${e.fps.toFixed(0)}fps, ${c}\xD7${u}`:`\uBA48\uCDA4, ${c}\xD7${u}`)}};var co=i=>document.getElementById(i),dr=co("veil"),Vx=co("msg"),Wx=co("bar"),Ol=co("film"),Ch=co("stage"),Bl=new URLSearchParams(location.search),Ph=i=>{dr.className="fail",Vx.textContent=i,dr.isConnected||Ch.append(dr)},Ih=()=>new Promise(i=>{let t=!1,e=()=>{t||(t=!0,i())};requestAnimationFrame(()=>setTimeout(e)),setTimeout(e,80)}),zl=async i=>{Wx.style.transform=`scaleX(${i})`,await Ih()};async function qx(){let i=Ol.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:Bl.has("shot")});if(!i||!(i.getExtension("EXT_color_buffer_float")||i.getExtension("EXT_color_buffer_half_float")))return Ph("\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 \uC7A5\uBA74\uC744 \uADF8\uB9B4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uD558\uB4DC\uC6E8\uC5B4 \uAC00\uC18D\uC744 \uCF1C\uAC70\uB098 \uCD5C\uC2E0 Chrome, Edge, Firefox, Safari\uC5D0\uC11C \uC5F4\uC5B4 \uC8FC\uC138\uC694.");let t=pe.gl=new cl({canvas:Ol,context:i});t.outputColorSpace=ms,t.toneMapping=Wn,t.autoClear=!1,t.info.autoReset=!1,oe.enabled=!1,Ol.addEventListener("webglcontextlost",c=>{c.preventDefault(),Ph("\uADF8\uB798\uD53D \uC7A5\uCE58\uAC00 \uCD08\uAE30\uD654\uB418\uC5B4 \uC7AC\uC0DD\uC774 \uBA48\uCDC4\uC2B5\uB2C8\uB2E4. \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uBA74 \uB2E4\uC2DC \uC7AC\uC0DD\uB429\uB2C8\uB2E4.")});let e=new Nl,n=new Fl(e,Ol,Ch),s=[performance.now()];await e.build(zl),s.push(performance.now()),n.layout(),e.post.size(...n.dims(0),e.Q),await e.compile(),s.push(performance.now()),await zl(.88),e.reflect(),n.glance();for(let c of n.slow?[5.6,13.1,18]:[.6,2.4,4.5,5.6,8.5,12.3,13.1,14.6,16.6,18,19.6])n.draw(c),await Ih();s.push(performance.now()),await zl(.95);let r=Bl.has("manual");r||await n.calibrate(Ih),s.push(performance.now()),n.prepare(),n.draw(0),await zl(1);let o=0;addEventListener("resize",()=>{clearTimeout(o),o=setTimeout(()=>{n.layout()&&n.prepare(),n.still=!0},120)});let l=new Ul(Ch,n);if(n.onFrame=(c,u)=>l.update(c,u),Bl.has("hud")&&l.toggle(!0),addEventListener("keydown",c=>{c.ctrlKey||c.metaKey||c.altKey||(c.code==="Space"?(c.preventDefault(),n.toggle()):c.code==="KeyH"?l.toggle():(c.code==="ArrowLeft"||c.code==="ArrowRight")&&(c.preventDefault(),n.playing=!1,n.seek(n.t+(c.code==="ArrowLeft"?-1:1)*(c.shiftKey?.5:1/30))))}),window.temple={world:e,player:n,hud:l,gl:t,post:e.post,Q:e.Q,scene:e.scene,cam:e.cam,load:s.slice(1).map((c,u)=>Math.round(c-s[u])),seek(c){if(r)return e.frame(c);n.playing=!1,n.seek(c)},resize(c,u){t.setSize(c,u,!1),e.post.size(c,u,e.Q)}},window.templeReady=!0,r){dr.remove();return}let a=parseFloat(Bl.get("t"));dr.classList.add("gone"),setTimeout(()=>dr.remove(),700),n.start(Number.isFinite(a)?rn(a,0,19.99):0)}qx().catch(i=>{console.error(i),Ph("\uC7A5\uBA74\uC744 \uC900\uBE44\uD558\uB2E4\uAC00 \uBB38\uC81C\uAC00 \uC0DD\uACBC\uC2B5\uB2C8\uB2E4. \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD574 \uC8FC\uC138\uC694.")});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
