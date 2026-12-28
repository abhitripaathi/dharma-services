import {NextResponse} from "next/server";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import path from "node:path";

const store=path.join(process.cwd(),".local-preview","employees.json");
type Employee={id:string;name:string;phone:string;email:string;address:string;designation:string;department:string;joiningDate:string;salary:number;status:"Active";createdAt:string};
async function readRecords():Promise<Employee[]>{
 await mkdir(path.dirname(store),{recursive:true});
 try{return JSON.parse(await readFile(store,"utf8")) as Employee[]}
 catch{return []}
}
export async function GET(){
 if(process.env.NODE_ENV==="production")return NextResponse.json({error:"Preview API is disabled in production."},{status:404});
 return NextResponse.json({employees:await readRecords(),mode:"local-preview"});
}
export async function POST(request:Request){
 if(process.env.NODE_ENV==="production")return NextResponse.json({error:"Preview API is disabled in production."},{status:404});
 try{
  const body=await request.json();
  const name=String(body.name??"").trim(),phone=String(body.phone??"").trim();
  const designation=String(body.designation??"").trim(),department=String(body.department??"").trim();
  const joiningDate=String(body.joiningDate??"").trim(),salary=Number(body.salary);
  if(!name||!phone||!designation||!department||!joiningDate||!Number.isFinite(salary)||salary<=0)
   return NextResponse.json({error:"Please provide all required employee details and a valid salary."},{status:400});
  const employees=await readRecords();
  const employee:Employee={id:"DS-LOCAL-"+String(Date.now()).slice(-6),name,phone,email:String(body.email??"").trim(),address:String(body.address??"").trim(),designation,department,joiningDate,salary,status:"Active",createdAt:new Date().toISOString()};
  employees.unshift(employee);
  await writeFile(store,JSON.stringify(employees,null,2),"utf8");
  return NextResponse.json({employee,mode:"local-preview"},{status:201});
 }catch{return NextResponse.json({error:"Could not save the employee preview record."},{status:400})}
}
