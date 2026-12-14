/* Screenshot check for the Upside-Down World: flipped speakers' bubbles must sit below them, tail up. node tools/check-upside-down.js */
const PW=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await PW.chromium.launch();const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file:///mnt/project-files/points-or-perish/index.html');await pg.waitForFunction(()=>window.__bgIds&&POP.BG_DEFS&&POP.BG_DEFS.upside_down,null,{timeout:20000});
 const res=[];
 for(const [who,names] of [['A',['Lamp','Feather']],['B',['Lamp','Feather']],['host',['Lamp','Feather']]]){
  await pg.evaluate(({who,names})=>{const G=window.__game,c=names.map(n=>G.ROSTER.find(x=>x.n===n));
   G.ST={q:[{trip:false,bg:'upside_down',tw:null,up:{},cs:{A:c[0],B:c[1]},lines:[{who:'A',say:'Why is the sky down there?'},{who:'B',say:'*floats calmly*'},{who:'host',say:'Everybody hold onto the grass!'}]}],li:{A:0,B:1,host:2}[who],cb:()=>{}};G.go('story')},{who,names});
  await pg.waitForTimeout(900);await pg.locator('canvas').screenshot({path:`/tmp/flip-${who}.png`});res.push([who,await pg.evaluate(()=>window.__lastBubble)])}
 console.log(JSON.stringify(res));console.log(errs.join('|')||'no errors');await b.close()})();
