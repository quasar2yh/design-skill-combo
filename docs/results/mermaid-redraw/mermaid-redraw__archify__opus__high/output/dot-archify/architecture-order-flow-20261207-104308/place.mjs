import fs from 'node:fs';
const doc = JSON.parse(fs.readFileSync('candidate.json','utf8'));
const cx=[120,330,540,780,1000,1220,1420,1610];
const ry={r0:60,r1:190,r2:360,r3:500,r4:640,r5:770,r6:920};
const P={A:[0,'r1',160],B:[1,'r1',128],C:[1,'r0',128],D:[2,'r1',128],
 E:[2,'r2',128],F:[3,'r2',184],G:[1,'r2',152],H:[2,'r3',128],
 I:[3,'r0',184],J:[4,'r0',152],K:[5,'r0',128],L:[5,'r1',168],M:[6,'r0',128],
 N:[3,'r5',128],O:[4,'r5',144],P:[5,'r5',192],Q:[4,'r6',192],R:[5,'r4',128],S:[6,'r5',128],T:[7,'r5',128],U:[7,'r4',128],V:[7,'r2',216]};
delete doc.layout;
for (const c of doc.components){const [col,row,w]=P[c.id]; c.pos=[cx[col]-w/2, ry[row]]; c.size=[w,60];}
fs.writeFileSync('candidate.json', JSON.stringify(doc,null,2));
