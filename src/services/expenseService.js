import api from './api';
export const expenseService = {
  getAll:(p)=>api.get('/expenses',{params:p}),
  create:(d)=>{ const f=new FormData(); Object.keys(d).forEach(k=>{ if(d[k]!==undefined) f.append(k,d[k]); }); return api.post('/expenses',f,{headers:{'Content-Type':'multipart/form-data'}}); },
  update:(id,d)=>api.put('/expenses/'+id,d), delete:(id)=>api.delete('/expenses/'+id),
};