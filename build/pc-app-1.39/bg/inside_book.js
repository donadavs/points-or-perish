(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'inside_book',name:'Inside a Storybook',indoor:true,tod:'day',
trip:'Somebody read the magic words out loud at story time, and now we are inside the storybook. Please turn the page gently.',
lines:['Once upon a time, I was very confused. The end.','The hills are made of paper. I can see the words on them.','I hope this is a happy ending kind of book.'],
draw(){K.fill('#fdf0d5');shp([[-10,0],[480,30],[970,0],[970,560],[480,540],[-10,560]],'#fffaf0',4);ln(480,30,480,540,4,'#c8b88a');
 for(let y=60;y<220;y+=22){ln(60,y,430,y,2,'#ccc0a0');ln(530,y,900,y,2,'#ccc0a0')}
 txt('Once upon a time...',245,52,28,'#6d4c41');
 g.save();g.translate(0,0);for(const[x,h,c]of[[200,140,'#ffcad4'],[740,170,'#cde4b8']]){shp([[x-150,430],[x-80,430-h*.6],[x,430-h],[x+80,430-h*.5],[x+150,430]],c,3);for(let k=0;k<4;k++)ln(x-60,430-h*.4+k*18,x+60,430-h*.4+k*18,1.5,'#99857a')}g.restore();
 shp(rr(560,230,90,110,4),'#e9c46a',3);shp([[548,234],[605,180],[662,234]],'#8d6e63',3);shp(rr(590,290,30,50,12),'#6d4c41',2);
 K.ground(430,'#e9dcc9');for(let x=0;x<W;x+=100)txt(['and','the','big','wolf','was','very','nice','too','.','!'][x/100|0],x+50,480,22,'#99857a')},
anim(t){const q=(t*.3)%1;txt('~',100+q*760,260+Math.sin(t*3)*20,30,'#8338ec')}
});})();
