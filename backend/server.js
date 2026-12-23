const express=require('express');
const pool=require('./db');
const app=express();
app.use(express.json({limit:'16kb'}));
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function result(moves){
  if(!Array.isArray(moves)||moves.length>9)return null;
  const board=Array(9).fill(''); let winner=null;
  for(let i=0;i<moves.length;i++){
    const cell=moves[i], symbol=i%2?'O':'X';
    if(winner||!Number.isInteger(cell)||cell<0||cell>8||board[cell])return null;
    board[cell]=symbol;
    if(lines.some(l=>l.every(j=>board[j]===symbol)))winner=symbol;
  }
  return winner||(board.every(Boolean)?'Draw':null);
}
app.get('/health',async(req,res)=>{try{await pool.query('SELECT 1 FROM games LIMIT 1');res.json({status:'healthy',database:'connected'});}catch(e){res.status(503).json({status:'unhealthy'});}});
app.post('/api/games',async(req,res)=>{
  const {match_id,player_x,player_o,moves}=req.body||{};
  const winner=result(moves);
  if(typeof match_id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(match_id)||![player_x,player_o].every(n=>typeof n==='string'&&n.trim()&&n.trim().length<=100)||player_x.trim().toLowerCase()===player_o.trim().toLowerCase()||!winner)return res.status(400).json({message:'Invalid match'});
  const inserted=await pool.query('INSERT INTO games(match_id,player_x,player_o,winner,moves) VALUES($1,$2,$3,$4,$5) ON CONFLICT(match_id) DO NOTHING RETURNING *',[match_id,player_x.trim(),player_o.trim(),winner,JSON.stringify(moves)]);
  if(inserted.rowCount)return res.status(201).json(inserted.rows[0]);
  const existing=(await pool.query('SELECT * FROM games WHERE match_id=$1',[match_id])).rows[0];
  if(existing.player_x!==player_x.trim()||existing.player_o!==player_o.trim()||JSON.stringify(existing.moves)!==JSON.stringify(moves))return res.status(409).json({message:'Match ID already used'});
  res.json(existing);
});
app.get('/api/games',async(req,res)=>res.json((await pool.query('SELECT * FROM games ORDER BY id DESC LIMIT 20')).rows));
app.get('/api/stats',async(req,res)=>res.json((await pool.query(`SELECT COUNT(*)::int AS total_games, COUNT(*) FILTER(WHERE winner='X')::int AS x_wins, COUNT(*) FILTER(WHERE winner='O')::int AS o_wins, COUNT(*) FILTER(WHERE winner='Draw')::int AS draws FROM games`)).rows[0]));
app.get('/api/players',async(req,res)=>res.json((await pool.query(`SELECT player_name, COUNT(*)::int AS games_played, COUNT(*) FILTER(WHERE winner=symbol)::int AS total_wins, COUNT(*) FILTER(WHERE winner='X' AND symbol='X')::int AS x_wins, COUNT(*) FILTER(WHERE winner='O' AND symbol='O')::int AS o_wins, COUNT(*) FILTER(WHERE winner='Draw')::int AS draws FROM (SELECT player_x AS player_name,'X' AS symbol,winner FROM games UNION ALL SELECT player_o,'O',winner FROM games) p GROUP BY player_name ORDER BY total_wins DESC,player_name`)).rows));
app.use((err,req,res,next)=>{console.error(err);res.status(err.status===400?400:500).json({message:'Request failed'});});
app.listen(3000,'0.0.0.0',()=>console.log('Backend listening on port 3000'));
