import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function createDB(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../drizzle/0000_shared_demo.sql',import.meta.url),'utf8'));
  return {prepare(sql){const stmt=db.prepare(sql);return{bind(...args){return {
    async first(){return stmt.get(...args)||null},
    async run(){const res=stmt.run(...args);return {meta:{changes:Number(res.changes)}}}
  }}}}};
}
