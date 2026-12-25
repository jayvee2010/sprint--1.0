import http from 'node:http';
import {readFileSync} from 'node:fs';
import {createDB} from './sqlite-adapter.mjs';
const w=await import(new URL('../dist/server/index.js',import.meta.url));
const env={DB:createDB()};
const portIndex=process.argv.indexOf('--port');const port=Number(portIndex>=0?process.argv[portIndex+1]:process.env.PORT||4173);
const hostIndex=process.argv.indexOf('--host');const host=hostIndex>=0?process.argv[hostIndex+1]:'127.0.0.1';
http.createServer(async(req,res)=>{
 try{
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const body=Buffer.concat(chunks);const method=req.method||'GET';
  const request=new Request('http://'+req.headers.host+req.url,{method,headers:req.headers,...(!['GET','HEAD'].includes(method)?{body}: {})});
  const response=await w.default.fetch(request,env);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500);res.end('Preview request failed')}
}).listen(port,host,()=>console.log('Sprint preview local database at http://127.0.0.1:'+port));
