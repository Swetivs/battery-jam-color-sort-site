(()=>{
  'use strict';
  const root=document.querySelector('[data-sort-demo]');
  if(!root)return;
  const labels={
    ro:{
      names:['cyan','roz'],
      choose:'Alege o baterie cu celule de mutat.',
      first:'Atinge bateria 1, apoi bateria 2 pentru a muta celula roz.',
      next:'Acum mută celula cyan din bateria 3 în bateria 1.',
      win:'Ambele baterii sunt încărcate la 100%. Demo rezolvat!',
      empty:'Bateria este goală. Alege o baterie cu celule.',
      charged:'Bateria este plină și blocată la 100%.',
      destination:color=>`Alege o baterie goală sau cu ${color} în vârf. Atinge din nou sursa pentru a anula selecția.`,
      full:'Nu mai este loc în bateria aleasă.',
      mismatch:'Alege o baterie goală sau cu aceeași culoare în vârf.',
      nothing:'Nu există mutări de anulat.',
      battery:'Bateria',fullName:'încărcată',emptyName:'goală',order:'de jos în sus',undo:'Anulează',reset:'Repornește demo'
    },
    en:{
      names:['cyan','pink'],
      choose:'Choose a battery with cells to move.',
      first:'Tap battery 1, then battery 2 to move the pink cell.',
      next:'Now move the cyan cell from battery 3 to battery 1.',
      win:'Both batteries are charged to 100%. Demo solved!',
      empty:'That battery is empty. Choose one with cells.',
      charged:'That battery is full and locked at 100%.',
      destination:color=>`Choose an empty battery or one with ${color} on top. Tap the source again to cancel.`,
      full:'There is no room in that battery.',
      mismatch:'Choose an empty battery or one with the same top color.',
      nothing:'There are no moves to undo.',
      battery:'Battery',fullName:'charged',emptyName:'empty',order:'bottom to top',undo:'Undo',reset:'Reset demo'
    }
  };
  const words=labels[root.dataset.lang==='en'?'en':'ro'];
  const initial=[[0,0,0,1],[1,1,1],[0]];
  const colors=[{name:words.names[0],className:'cyan'},{name:words.names[1],className:'pink'}];
  let board=initial.map(t=>t.slice()),selected=-1,history=[];
  const buttons=[...root.querySelectorAll('[data-battery]')];
  const status=root.querySelector('[data-status]'),progress=root.querySelector('[data-progress]'),meter=root.querySelector('[data-meter]');
  const undoButton=root.querySelector('[data-action="undo"]'),resetButton=root.querySelector('[data-action="reset"]');
  const charged=t=>t.length===4&&t.every(x=>x===t[0]);
  const solved=()=>board.filter(t=>t.length).every(charged)&&board.filter(t=>t.length).length===2;
  const run=t=>{if(!t.length)return 0;let n=1;for(let i=t.length-2;i>=0&&t[i]===t[t.length-1];i--)n++;return n;};
  function say(message){status.textContent=message;}
  function render(){
    let count=0;
    buttons.forEach((button,index)=>{
      const cells=board[index],shell=button.querySelector('[data-cells]'),full=charged(cells);if(full)count++;
      shell.replaceChildren();
      for(let slot=0;slot<4;slot++){
        const holder=document.createElement('span');holder.className='cell-slot';
        if(slot<cells.length){const cell=document.createElement('span');cell.className=`demo-cell ${colors[cells[slot]].className}`;
          if(index===selected && slot>=cells.length-run(cells))cell.classList.add('lifted');
          holder.append(cell);}
        shell.append(holder);
      }
      button.classList.toggle('is-charged',full);button.setAttribute('aria-pressed',String(index===selected));
      const description=cells.length?words.order+' '+cells.map(value=>colors[value].name).join(', '):words.emptyName;
      button.setAttribute('aria-label',`${words.battery} ${index+1}: ${description}${full?`, ${words.fullName}`:''}`);
    });
    progress.textContent=`${count} / 2`;meter.style.width=`${count*50}%`;
    root.querySelector('.demo-download').hidden=count!==2;
    undoButton.disabled=history.length===0;
    undoButton.textContent=words.undo;resetButton.textContent=words.reset;
  }
  function selectBattery(index){
    if(selected<0){
      if(!board[index].length){say(words.empty);return;}
      if(charged(board[index])){say(words.charged);return;}
      selected=index;say(words.destination(colors[board[index].at(-1)].name));render();return;
    }
    if(index===selected){selected=-1;say(words.choose);render();return;}
    const from=board[selected],to=board[index];
    if(!from.length||charged(from)){selected=-1;say(words.choose);render();return;}
    if(to.length===4){say(words.full);return;}
    if(to.length&&to[to.length-1]!==from[from.length-1]){say(words.mismatch);return;}
    const amount=Math.min(run(from),4-to.length);
    if(!amount){say(words.mismatch);return;}
    history.push(board.map(t=>t.slice()));
    const moving=from.splice(from.length-amount,amount);to.push(...moving);selected=-1;
    if(solved())say(words.win);
    else say(history.length===1?words.next:words.choose);
    render();
  }
  buttons.forEach((button,index)=>button.addEventListener('click',()=>selectBattery(index)));
  undoButton.addEventListener('click',()=>{if(!history.length){say(words.nothing);return;}board=history.pop();selected=-1;say(history.length?words.next:words.first);render();});
  resetButton.addEventListener('click',()=>{board=initial.map(t=>t.slice());history=[];selected=-1;say(words.first);render();});
  say(words.first);render();
})();
