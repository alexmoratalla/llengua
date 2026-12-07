'use strict';
const activity = JSON.parse(document.getElementById('activity').textContent);
const isCharacter = activity.kind === 'caracter';
const $ = id => document.getElementById(id);
const regions = ['Cap','Tronc','Extremitats'];
let questions, position, answers, checked;

function shuffled(items){
  const copy = items.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
function phrase(item,word){
  return isCharacter ? item.stem+' '+(word || '______')+'.' : item.stem;
}
function markRegion(name){
  document.querySelectorAll('[data-region]').forEach(part=>{
    part.classList.toggle('highlight',part.dataset.region===name);
  });
}
function render(){
  const item=questions[position];
  checked=false;$('group').disabled=false;
  $('count').textContent=(isCharacter?'Escena ':'Part del cos ')+(position+1)+' de '+questions.length;
  $('scene').textContent=item.scene || '';
  $('phrase').textContent=phrase(item);
  const choices=isCharacter?shuffled(item.choices):regions;
  $('options').replaceChildren(...choices.map(value=>{
    const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');
    input.type='radio';input.name='choice';input.value=value;span.textContent=value;
    label.append(input,span);return label;
  }));
  $('feedback').replaceChildren();$('notice').textContent='';$('action').textContent='Comprova';markRegion(null);
}
function start(){
  questions=shuffled(activity.items);position=0;answers=[];
  $('result').hidden=true;$('quiz').hidden=false;render();
}
function feedback(item,choice){
  const right=choice===item.answer;
  const verdict=document.createElement('strong'),reason=document.createElement('p');
  verdict.className=right?'good':'wrong';
  verdict.textContent=right?'✓ Encert! '+item.answer: 'Havies triat «'+choice+'». La resposta és «'+item.answer+'».';
  reason.textContent=item.reason;return [verdict,reason];
}
function finish(){
  const hits=questions.filter((item,i)=>item.answer===answers[i]).length;
  $('score').textContent='Nota: '+(10*hits/questions.length).toLocaleString('ca-ES',{maximumFractionDigits:1})+' / 10';
  $('summary').textContent='Has encertat '+hits+' de '+questions.length+' respostes.';
  $('review').replaceChildren(...questions.map((item,i)=>{
    const row=document.createElement('div'),title=document.createElement('strong');
    row.className='review-item';title.textContent=phrase(item,item.answer);row.append(title);
    if(item.scene){const scene=document.createElement('p');scene.className='review-scene';scene.textContent=item.scene;row.append(scene);}
    row.append(...feedback(item,answers[i]));return row;
  }));
  $('quiz').hidden=true;$('result').hidden=false;$('score').focus();
}
$('quiz').onsubmit=event=>{
  event.preventDefault();
  if(checked){
    if(position===questions.length-1){finish();return;}
    position++;render();$('phrase').focus();return;
  }
  const choice=$('quiz').elements.choice.value;
  if(!choice){$('notice').textContent='Tria una resposta.';$('options').querySelector('input').focus();return;}
  const item=questions[position];answers.push(choice);checked=true;
  $('group').disabled=true;$('notice').textContent='';
  $('feedback').replaceChildren(...feedback(item,choice));$('phrase').textContent=phrase(item,item.answer);
  if(!isCharacter)markRegion(item.answer);
  $('action').textContent=position===questions.length-1?'Vore la nota':'Següent';
};
$('restart').onclick=()=>{start();$('phrase').focus();};
start();
