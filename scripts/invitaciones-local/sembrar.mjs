// Llena el entorno local de invitaciones de muestra y escribe las llaves de sus paneles. Solo local.
import fs from 'node:fs';import crypto from 'node:crypto';import pg from 'pg';
const K=JSON.parse(fs.readFileSync(new URL('datos/claves.json',import.meta.url)));
const sql=new pg.Client({host:'127.0.0.1',port:54390,user:'postgres',password:'local',database:'xpeak'});await sql.connect();
await sql.query('delete from evento_frecuencia');
let ip=0;const f=async(fn,b)=>{const r=await fetch(`${K.api}/functions/v1/${fn}`,{method:'POST',headers:{'Content-Type':'application/json',Origin:'http://localhost:5173','x-prueba-ip':`10.7.${Math.floor(++ip / 250)}.${ip % 250}`},body:JSON.stringify(b)});return r.json()};
const G=['Marta Ruiz','Pablo','Lucía y Dani','Tía Carmen','Hugo Ferrer','Inés','Javi','Noelia Santos','Álvaro','Paula Gil','Sergio','Abuela Pilar','Raquel','Nacho Vidal López','Elena'];
const M=[['espejos','Irene','Cumpleaños','30',12],['hinchable','Mateo','Cumpleaños','18',15],['bodegon','Elena','Cumpleaños','50',7],['eclipse','Ana y Luis','Aniversario','',3],['papel','Olivia','Cumpleaños','4',0],['arcade','Maximiliano','Cumpleaños','11',5],['cartel','Construcciones y Reformas SL','Evento de empresa','',4],['cabina','Hugo','Cumpleaños','25',2]];
const out={};let j=0;
for(const [plantilla,nombre,tipo,edad,n] of M){
  const fecha=new Date(Date.now()+(9+ ++j*5)*864e5).toISOString().slice(0,10);
  const r=await f('invitacion-compra',{accion:'crear',intento:crypto.randomUUID(),plantilla,correo:`muestra-${plantilla}@ejemplo.invalid`,extras:[],datos:{tipo,nombre,edad,fecha,hora:'20:30',lugar:'Finca El Olivar, Calle Mayor 3, Madrid',mensaje:'',acompanantes:true}});
  if(!r.llave){console.log(plantilla,r);continue}
  const p=await f('invitacion-panel',{accion:'ver',llave:r.llave});out[plantilla]={llave:r.llave,codigo:p.codigo,titulo:nombre};
  for(let i=0;i<n;i++)await f('invitacion-publica',{accion:'responder',codigo:p.codigo,navegador:crypto.randomBytes(16).toString('hex'),ms:5000,nombre:G[i],viene:i%5!==1,acompanantes:i%5===1?0:[1,0,2,0,3][i%5]});
  const q=await f('invitacion-panel',{accion:'ver',llave:r.llave});if(q.respuestas.length!==n)console.log('ojo',plantilla,q.respuestas.length,n);
}
fs.writeFileSync(new URL('datos/muestra.json',import.meta.url),JSON.stringify(out));console.log(Object.keys(out).join());await sql.end();
