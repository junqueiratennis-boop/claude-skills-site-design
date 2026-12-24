const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const x=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const c=await x.newPage();c.setDefaultTimeout(4000);
const U='file:///home/user/claude-skills-site-design/role-sp/prototipo/index.html';const s=async n=>{await c.waitForTimeout(350);await c.screenshot({path:n+'.png'});console.log('ok',n)};
const T=async(n,f)=>{try{await f()}catch(e){console.log('FALHA',n,e.message.split('\n')[0])}};
await c.goto(U);await s('s1');
await T('noite',async()=>{await c.getByText('Noite',{exact:true}).first().click();await s('s2')});
await T('rola',async()=>{await c.mouse.move(195,600);await c.mouse.wheel(0,480);await s('s2b')});
await c.goto(U+'#');await c.reload();
await T('exemplo',async()=>{await c.getByText('Bar Exemplo').first().click();await s('s3')});
await T('cumpriu',async()=>{await c.getByText('Cumpriu?').first().click();await c.waitForTimeout(300);await c.getByText('Cumpriu?').first().evaluate(e=>e.scrollIntoView({block:'center'}));await s('s4')});
await T('esq',async()=>{await c.getByText('Esquenta',{exact:true}).last().click();await c.getByText('Eu vou hoje').first().click();await c.waitForTimeout(300);await s('s5a');console.log((await c.locator('button:visible').allInnerTexts()).join('|'));
await c.getByText('Simular checagem').click();await c.waitForTimeout(300);console.log((await c.locator('button:visible').allInnerTexts()).join('|'));
const go=c.getByRole('button',{name:/Continuar|Próximo|Seguir/});if(await go.count())await go.first().click();await c.waitForTimeout(300);
const t=c.locator('input[type=text]:visible,input:not([type]):visible').first();await t.fill('Nanda');for(const i of await c.locator('input[type=checkbox]:visible').all())await i.check({force:true});
await c.getByRole('button',{name:'Entrar no papo'}).click();await c.waitForTimeout(500);const m=c.locator('textarea:visible,input:visible').last();await m.fill('chego umas 21h, guarda lugar!');await m.press('Enter');await c.waitForTimeout(3500);await s('s5')});
await T('dono',async()=>{await c.goto(U);await c.reload();await c.getByText(/Sou dono/).last().click();await s('s6')});
await b.close()})()
