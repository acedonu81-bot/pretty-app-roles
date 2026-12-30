// Mira que xpeak.es sirve la última versión de las invitaciones. No envía nada.
import { chromium } from 'playwright';setTimeout(()=>process.exit(1),55000);const b=await chromium.launch({channel:'chrome'});
const js={},p=await(await b.newContext({viewport:{width:390,height:780},serviceWorkers:'block'})).newPage();
p.on('pageerror',e=>console.log('PE',e.message));p.on('response',async r=>{if(r.url().endsWith('.js'))js[r.url()]=await r.text().catch(()=>'')});
const hay=(...t)=>t.forEach(x=>console.log(x,'→',Object.values(js).some(s=>s.includes(x))));
await p.goto('https://xpeak.es/pedir?interno=1');await p.waitForTimeout(3500);console.log('campos',await p.locator('form [data-campo]').count());hay('hablar por el chat');
await p.goto('https://xpeak.es/mis-invitaciones');await p.waitForTimeout(3000);hay('Enviar la invitación por WhatsApp','Enviar recordatorio');
await p.goto('https://xpeak.es/invitaciones');await p.waitForTimeout(2500);hay('hasta 1.000','1.000');process.exit(0);
