const s=require('sherpa-onnx-node');const fs=require('fs');const M='/home/user/dl/model/vits-piper-en_US-libritts_r-medium/';
const tts=new s.OfflineTts({model:{vits:{model:M+'en_US-libritts_r-medium.onnx',tokens:M+'tokens.txt',dataDir:M+'espeak-ng-data'},numThreads:4,provider:'cpu'},maxNumSentences:1});
const out=fs.openSync('/tmp/scan.bin','w');const idx=[];
(async()=>{for(let sid=0;sid<tts.numSpeakers;sid++){const a=await tts.generateAsync({text:'Welcome back, contestants! Today we have a very exciting challenge for you.',sid,speed:1});
 const b=Buffer.from(a.samples.buffer,a.samples.byteOffset,a.samples.byteLength);idx.push([sid,b.length/4]);fs.writeSync(out,b)}
 fs.writeFileSync('/tmp/scan.json',JSON.stringify(idx));console.log('done')})();
