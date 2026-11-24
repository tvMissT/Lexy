'use strict';
(()=>{
const $=id=>document.getElementById(id),guide=document.querySelector('.guide');
const asset=p=>window.INLINE_ASSETS?.[p]||p;
let deck=[],index=0,phase='welcome',run=0,token=0,voice=null,utterance=null,timer=null,voiceTimer=null,lastFirst=null;
function mix(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function shuffle(){let d;for(let n=0;n<200;n++){d=mix(ROUNDS);if(d[0].word!==lastFirst&&!d.some((r,i)=>i>0&&r.word===d[i-1].word)&&!d.some((r,i)=>i>1&&r.letter===d[i-1].letter&&r.letter===d[i-2].letter))break}lastFirst=d[0].word;return d}
function stop(){token++;clearTimeout(voiceTimer);clearTimeout(timer);if(voice){voice.onended=null;voice.onerror=null;voice.pause();voice=null}utterance=null;guide.classList.remove('talking')}
function update(){const done=phase==='finish'?deck.length:index;const total=ROUNDS.length;$('counter').textContent=(phase==='welcome'?0:phase==='finish'?total:index+1)+' / '+total;$('progressFill').style.width=done/total*100+'%';document.querySelector('.progress').setAttribute('aria-valuenow',done);$('tick').disabled=$('cross').disabled=phase!=='question';document.querySelector('.answers').classList.toggle('ready',phase==='question');$('replay').disabled=!['intro','question','speaking','finish','retry','feedbackSound'].includes(phase)}
function blocked(){guide.classList.remove('talking');$('response').textContent='🔊';$('replay').disabled=false}
function audio(path,after){stop();const t=token,r=run;guide.classList.add('talking');voice=new Audio(asset(path));voice.preload='auto';voice.setAttribute('playsinline','');const finish=()=>{if(t!==token||r!==run)return;clearTimeout(voiceTimer);guide.classList.remove('talking');voice.onended=null;voice.onerror=null;if(after)after()};voice.onended=finish;voice.onerror=()=>{if(t===token)blocked()};voice.play().catch(()=>{if(t===token)blocked()})}
function word(after){audio(deck[index].audio,after)}
function beginRound(){stop();const roundToken=token,roundRun=run;phase='speaking';$('round').hidden=false;$('finish').hidden=true;$('picture').style.visibility='hidden';$('next').hidden=true;$('response').textContent='';$('response').className='response';$('tick').classList.remove('chosen');$('cross').classList.remove('chosen');const row=deck[index];$('letter').textContent=row.letter+row.letter.toLowerCase();update();
const picture=$('picture'),loader=new Image();
const current=()=>roundToken===token&&roundRun===run&&deck[index]===row;
loader.onerror=()=>{if(!current())return;$('response').textContent='🔄';$('replay').disabled=false};
loader.onload=async()=>{
 if(!current())return;picture.src=loader.src;
 try{if(picture.decode)await picture.decode()}catch(e){if(current())loader.onerror();return}
 if(!current())return;picture.style.visibility='visible';
 word(()=>{phase='question';update()});
};loader.src=asset(row.image);
}
function next(){if(phase!=='feedback')return;stop();index++;if(index===deck.length)finish();else beginRound()}
function schedule(){if(document.hidden)return;const r=run;timer=setTimeout(()=>{if(r===run)next()},650)}
function feedback(){phase='feedback';$('next').hidden=false;update();schedule()}
function answer(value){if(phase!=='question')return;const yes=value===deck[index].correct;phase=yes?'feedbackSound':'retry';$('response').className=yes?'response good':'response wrong';$('response').textContent=yes?'✦':'↻';update();if(yes){$(value?'tick':'cross').classList.add('chosen');audio('audio/correct.mp3',feedback)}else{audio('audio/retry.mp3',()=>{const r=run;timer=setTimeout(()=>{if(r===run)beginRound()},250)})}}
function clearBubbles(){window.LexySnow.clear()}
function start(){run++;stop();clearBubbles();deck=shuffle();index=0;phase='intro';$('welcome').hidden=true;$('finish').hidden=true;$('round').hidden=false;$('letter').textContent='';$('picture').style.visibility='hidden';$('response').textContent='';$('next').hidden=true;update();audio('audio/intro.mp3',beginRound)}
function finish(){stop();phase='finish';$('round').hidden=true;$('finish').hidden=false;update();audio('audio/ending.mp3');window.LexySnow.start()}
$('start').onclick=start;$('again').onclick=start;$('tick').onclick=()=>answer(true);$('cross').onclick=()=>answer(false);$('next').onclick=next;
$('replay').onclick=()=>{if(phase==='intro')audio('audio/intro.mp3',beginRound);else if(phase==='finish')audio('audio/ending.mp3');else if(phase==='feedbackSound'){stop();feedback()}else beginRound()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop()}else if(phase==='feedback')schedule();else if(['question','speaking','retry'].includes(phase))beginRound();else if(phase==='feedbackSound')feedback();else if(phase==='intro')audio('audio/intro.mp3',beginRound)});
document.querySelector('.lexy').src=asset('assets/lexy.webp');update();
})();
