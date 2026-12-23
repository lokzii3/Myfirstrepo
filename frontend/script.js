const $ = id => document.getElementById(id);
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board, turn, active, moves, matchId, pending;
const cells = Array.from({length:9}, (_, i) => {
  const cell = document.createElement('button'); cell.className='cell'; cell.setAttribute('aria-label', `Cell ${i+1}`); cell.onclick=()=>play(i); $('board').append(cell); return cell;
});
function restart() {
  board=Array(9).fill(''); turn='X'; active=true; moves=[]; matchId=crypto.randomUUID(); pending=null;
  $('playerX').disabled=$('playerO').disabled=false; $('retry').hidden=true; $('restart').disabled=false;
  cells.forEach(c=>{c.textContent='';c.className='cell';}); $('status').textContent="Player X's turn"; $('message').textContent='';
}
function play(i) {
  if (!active || board[i]) return;
  const x=$('playerX').value.trim(), o=$('playerO').value.trim();
  if (!x || !o || x.toLowerCase()===o.toLowerCase()) { $('message').textContent='Enter two different player names.'; return; }
  $('playerX').disabled=$('playerO').disabled=true; $('message').textContent='';
  board[i]=turn; moves.push(i); cells[i].textContent=turn; cells[i].classList.add(turn);
  const winner=lines.some(l=>l.every(j=>board[j]===turn))?turn:board.every(Boolean)?'Draw':null;
  if(winner) { active=false; $('status').textContent=winner==='Draw'?"It's a Draw!":`${winner==='X'?x:o} (${winner}) Wins!`; pending={match_id:matchId,player_x:x,player_o:o,moves:[...moves]}; save(); return; }
  turn=turn==='X'?'O':'X'; $('status').textContent=`${turn==='X'?x:o} (${turn})'s turn`;
}
async function request(path, options) { const r=await fetch(path,options); if(!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }
async function save() {
  $('restart').disabled=true; $('retry').hidden=true; $('message').textContent='Saving result...';
  try { await request('/api/games',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pending)}); pending=null; $('message').textContent='Game saved!'; }
  catch(e) { $('message').textContent='Save not confirmed. Retry safely or restart to discard the pending result.'; $('retry').hidden=false; }
  finally { $('restart').disabled=false; }
  if(!pending) await refresh();
}
function rows(id, data) { const table=$(id); table.replaceChildren(); data.forEach(values=>{const row=table.insertRow(); values.forEach(v=>{row.insertCell().textContent=v;});}); }
async function refresh() {
  try { const [stats,games,players]=await Promise.all(['/api/stats','/api/games','/api/players'].map(p=>request(p))); Object.entries(stats).forEach(([k,v])=>$(k).textContent=v);
    rows('history',games.map(g=>[g.player_x,g.player_o,g.winner==='Draw'?'Draw':`${g.winner==='X'?g.player_x:g.player_o} (${g.winner})`,new Date(g.played_at).toLocaleString()]));
    rows('players',players.map(p=>[p.player_name,p.games_played,p.x_wins,p.o_wins,p.total_wins,p.draws]));
  } catch(e) { $('message').textContent='Unable to load statistics from backend.'; }
}
$('restart').onclick=restart; $('retry').onclick=save; restart(); refresh();
