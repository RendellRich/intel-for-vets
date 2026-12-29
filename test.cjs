const {chromium}=require(process.env.PW||'playwright');
// [answers, must show, must not show]
const P=[
['FL vet 100 PT honorable post911',{who:'V',st:'FL',rate:'pt',era:['5'],dis:'H'},'florida-homestead-total-pt va-dental-class-iv federal-tpd-discharge florida-hunt-fish-disabled va-smc-s va-smc-high federal-access-pass family-champva family-dea-ch35','florida-dental-grant va-tdiu family-dic-10-year va-dental-180-days gaps-oth-discharge-care'],
['FL vet no rating, teeth',{who:'V',st:'FL',rate:'none',dis:'H',need:['teeth']},'florida-dental-grant free-dental-lifeline-fl','va-clothing-allowance florida-property-5000-10pct florida-state-park-lifetime-pass'],
['GA vet 70',{who:'V',st:'GA',rate:'70',dis:'H'},'va-tdiu family-add-dependents va-hisa','va-smc-high florida-dental-grant florida-free-airport-parking business-fl-local-business-tax'],
['OTH vet FL',{who:'V',st:'FL',rate:'none',dis:'O'},'gaps-oth-discharge-care federal-discharge-upgrade va-vet-centers free-va-crisis-care grants-t2t-case-management','florida-dental-grant grants-project-vetrelief gaps-federal-vra'],
['Dishonorable',{who:'V',dis:'D'},'federal-discharge-upgrade','va-hisa va-tdiu grants-t2t-case-management gaps-oth-discharge-care'],
['Bad conduct',{who:'V',dis:'B'},'gaps-oth-discharge-care federal-discharge-upgrade','florida-homestead-total-pt'],
['General discharge FL',{who:'V',st:'FL',rate:'50',dis:'G'},'grants-project-vetrelief florida-property-5000-10pct gaps-federal-vra','florida-state-park-lifetime-pass free-ivmf-o2o'],
['General discharge FL, teeth',{who:'V',st:'FL',rate:'50',dis:'G',need:['teeth']},'florida-dental-grant','florida-state-park-lifetime-pass'],
['Child of 50 vet',{who:'C',rate:'50'},'family-add-dependents','family-folds-of-honor'],
['Child of 70 vet',{who:'C',rate:'70'},'family-folds-of-honor','family-dea-ch35'],
['Child of a fallen member, no rating',{who:'W',rate:'none',era:['5']},'family-folds-of-honor family-fry-scholarship','family-dic-10-year'],
['Wartime survivor',{who:'W',era:['2']},'va-pension-aid-attendance family-survivors-pension','family-fry-scholarship'],
['Vietnam wartime vet no rating',{who:'V',rate:'none',era:['2'],dis:'H'},'va-pension-aid-attendance va-hearing-aids','va-tsgli-retro family-our-military-kids'],
['Peacetime vet',{who:'V',era:['3'],dis:'H'},'va-hisa','va-pension-aid-attendance va-tsgli-retro va-dental-180-days'],
['New veteran',{who:'V',era:['5','6'],rate:'none',dis:'H'},'va-dental-180-days gaps-federal-vra free-linkedin-premium','va-tdiu'],
['Guard member never deployed',{who:'V',rate:'none',era:['5'],dis:'H'},'gaps-guard-reserve-training-injury va-dental-180-days','va-tdiu'],
['Spouse of PT vet FL',{who:'S',st:'FL',rate:'pt',dis:'H'},'family-champva family-dea-ch35 family-fl-csddv family-derived-preference business-fl-local-business-tax florida-homestead-total-pt','family-dic-10-year family-month-of-death'],
['Spouse of 30 vet',{who:'S',rate:'30'},'family-add-dependents free-ivmf-o2o','family-champva family-dea-ch35 family-folds-of-honor'],
['Child of PT vet TX',{who:'C',st:'TX',rate:'pt',need:['school']},'family-dea-ch35 family-champva family-folds-of-honor','family-fl-csddv family-dic-10-year'],
['Caregiver of 100 vet',{who:'G',rate:'100'},'va-smc-high family-pcafc','family-dic-10-year'],
['Caregiver of 70 vet',{who:'G',rate:'70'},'family-pcafc family-hope-fund family-veteran-directed-care va-hisa','family-dic-10-year family-champva'],
['Caregiver of 30 vet',{who:'G',rate:'30'},'family-hope-fund family-veteran-directed-care','family-pcafc'],
['Survivor, vet 100',{who:'W',rate:'100',dis:'H'},'family-dic-spouse family-dic-10-year va-burial-allowance family-accrued-benefits family-month-of-death gaps-pact-act-dic-reapply family-champva','va-hisa va-hearing-aids va-tdiu'],
['Survivor, vet no rating post911',{who:'W',rate:'none',era:['5']},'family-fry-scholarship family-dic-spouse family-dea-ch35 va-burial-allowance','family-dic-10-year'],
['Survivor of Korea vet',{who:'W',era:['1']},'va-burial-allowance family-dea-ch35','family-fry-scholarship'],
['Nothing answered',{},'va-smc-k family-champva family-dic-10-year florida-dental-grant',''],
];
(async()=>{const b=await chromium.launch({executablePath:process.env.CH});let bad=0;const fs=require('fs');
const url='file://'+process.cwd()+'/preview/index.html';
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});p.on('request',r=>{if(!/^(file|data|blob)/.test(r.url())){bad++;console.log('OUTSIDE',r.url())}});
const set=async a=>{await p.goto(url);await p.evaluate(a=>{const c=(q,v)=>{document.getElementById(q+'-'+v).checked=true};if(a.who)c('who',a.who);(a.era||[]).forEach(v=>c('era',v));(a.need||[]).forEach(v=>c('need',v));st.value=a.st||'';rate.value=a.rate||'';dis.value=a.dis||'';ask.dispatchEvent(new Event('change'))},a)};
for(const[n,a,y,x]of P){await set(a);const ids=await p.$$eval('#out .f',l=>l.map(f=>f.id));const m=y.split(' ').filter(i=>i&&!ids.includes(i)),z=x.split(' ').filter(i=>i&&ids.includes(i));if(m.length||z.length)bad++;console.log(m.length||z.length?'FAIL':'ok',n,ids.length,m.join()&&'missing '+m,z.join()&&'extra '+z)}
await p.screenshot({path:'shots/desk.png'});
await set({who:'V',st:'FL',rate:'50',dis:'H',need:['teeth','home']});await p.locator('#list').scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('#list').scrollIntoView({behavior:'instant'}));await p.screenshot({path:'shots/desk-list.png'});
await p.evaluate(()=>document.querySelector('.help').scrollIntoView({behavior:'instant'}));await p.screenshot({path:'shots/desk-help.png'});
for(const[w,cs]of[[390,'light'],[390,'dark'],[360,'light']]){const q=await b.newPage({viewport:{width:w,height:844},colorScheme:cs});await q.goto(url);const o=await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad++;console.log('overflow',w,o);await q.screenshot({path:`shots/ph-${w}-${cs}.png`});await q.evaluate(()=>document.querySelector('#list').scrollIntoView({behavior:'instant'}));await q.screenshot({path:`shots/ph-${w}-${cs}-list.png`})}
// expiry: pretend it is June
const j=await b.newPage();await j.clock.install({time:new Date('2027-02-05T12:00:00')});await j.goto(url);console.log('Feb 5: discounts left',await j.$$eval('.disc li:not([hidden])',l=>l.length),'finds',await j.$$eval('#out .f',l=>l.length));
await j.clock.setFixedTime(new Date('2027-06-01T12:00:00'));await j.reload();console.log('June 1: finds',await j.$$eval('#out .f',l=>l.length),await j.textContent('#out'));
const s=await b.newPage();await s.goto(url.replace('preview','site'));await s.selectOption('#st','FL');await s.pdf({path:'shots/print.pdf',format:'Letter'});
console.log('bad',bad);await b.close()})();
