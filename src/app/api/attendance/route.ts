import {NextResponse} from "next/server";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import path from "node:path";
const file=path.join(process.cwd(),".local-preview","attendance.json");
type Entry={id:string;employeeId:string;date:string;status:"P"|"A"|"HD"|"WO"|"H"|"OT";overtimeHours:number;updatedAt:string};
async function all():Promise<Entry[]>{await mkdir(path.dirname(file),{recursive:true});try{return JSON.parse(await readFile(file,"utf8")) as Entry[]}catch{return []}}
export async function GET(){if(process.env.NODE_ENV==="production")return NextResponse.json({error:"Preview only"},{status:404});return NextResponse.json({entries:await all(),mode:"local-preview"})}
export async function POST(req:Request){if(process.env.NODE_ENV==="production")return NextResponse.json({error:"Preview only"},{status:404});try{const b=await req.json();if(!b.employeeId||!b.date||!["P","A","HD","WO","H","OT"].includes(b.status))return NextResponse.json({error:"Employee, date and valid status are required."},{status:400});const rows=await all();const entry:Entry={id:String(b.employeeId)+"_"+String(b.date),employeeId:String(b.employeeId),date:String(b.date),status:b.status,overtimeHours:Math.max(0,Number(b.overtimeHours)||0),updatedAt:new Date().toISOString()};const i=rows.findIndex(x=>x.id===entry.id);if(i>=0)rows[i]=entry;else rows.unshift(entry);await writeFile(file,JSON.stringify(rows,null,2));return NextResponse.json({entry,mode:"local-preview"},{status:201})}catch{return NextResponse.json({error:"Unable to save attendance."},{status:400})}}
