(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
id:'bloodstream',name:'The Bloodstream',indoor:true,tod:'day',
trip:'We shrank down to the size of a crumb and took a wrong turn into somebody\'s bloodstream. Everybody stay in your lane.',
lines:['This is the worst water slide I have ever been on!','Excuse me, little red donut, coming through!','Traffic report: red blobs moving fast, white blobs looking grumpy.'],
draw(){K.grad(['#7a0f2b','#c9184a','#7a0f2b']);shp([[-10,70],[W+10,90],[W+10,-10],[-10,-10]],'#590d22',4);shp([[-10,440],[W+10,420],[W+10,H+10],[-10,H+10]],'#590d22',4);
 for(let x=-40;x<W;x+=120)shp(ell(x+60,470+(x%3)*8,30,10,10),'#7a0f2b',2);
 shp(ell(780,240,56,52,16),'#f8f9fa',3);K.eyes(780,232,1.4,'#fff');ln(762,262,798,262,3)},
anim(t){for(let k=0;k<9;k++){const x=((k*130+t*120)%(W+160))-80,y=140+(k*67)%260;shp(ell(x,y,34,20,14),'#e5383b',3);shp(ell(x,y,14,7,10),'#a4161a',2)}}
});})();
