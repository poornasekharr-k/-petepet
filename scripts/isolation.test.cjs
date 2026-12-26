const test=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const fs=require('node:fs');
test("isolated PostgreSQL policies, invitations, storage metadata and reminders",async t=>{
const db=new PGlite();
t.after(()=>db.close());
const sql=s=>db.exec(s);
const value=async s=>Object.values((await db.query(s)).rows[0])[0];
await sql(`create role authenticated;create role anon;create schema auth;create schema storage;
create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
grant usage on schema auth,storage to authenticated,anon;
grant select,insert,update,delete on storage.objects to authenticated;`);
for(const file of fs.readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).sort()){
 try{await sql(fs.readFileSync('supabase/migrations/'+file,'utf8'))}catch(e){throw Error(file+' '+e.message+' '+e.position)}
}
await sql(fs.readFileSync('supabase/migrations/20261226170000_pet_life.sql','utf8'));
const [a,b,c]=Array.from({length:3},()=>crypto.randomUUID());
const as=id=>sql(`reset role;set role authenticated;set request.jwt.claim.sub='${id}'`);
for(const id of [a,b,c])await sql(`insert into auth.users values('${id}','${id}@example.invalid','{}')`);
await as(a);
const pet=await value("insert into pets(name,species,owner_id) values('QA','cat',auth.uid()) returning id");
const pass=async role=>value(`insert into care_passes(pet_id,permission,expires_at) values('${pet}','${role}',now()+interval '2 days') returning id`);
const invite=await pass("caretaker"),view=await pass("viewer");
const task=await value(`insert into care_events(pet_id,kind,title,due_at,assigned_pass) values('${pet}','Medication','QA task',now()-interval '1 minute','${invite}') returning id`);
await sql(`insert into pet_journal(pet_id,kind,label) values('${pet}','Sound','Test');
insert into storage.objects values('pet-journal','${a}/a'),('pet-photos','${a}/b')`);
const post=await value("insert into pet_board(category,species,body) values('Lost','cat','Test') returning id");
await sql("reset role;select queue_care_alerts();select queue_care_alerts()");
await as(a);assert.equal(await value("select count(*) from care_alerts"),1);
await as(b);
for(const table of ['pets','care_events','pet_journal','storage.objects','care_passes','care_alerts','shared_tasks()'])
 assert.equal(await value('select count(*) from '+table),0,table);
await assert.rejects(sql(`insert into storage.objects values('pet-journal','${a}/fake')`));
await assert.rejects(sql("select queue_care_alerts()"));
assert.equal(await value("select count(*) from pet_board"),1);
await sql(`delete from pet_board where id='${post}';insert into board_actions(action,body,post_id) values('Report','QA report','${post}')`);
assert.equal(await value("select count(*) from pet_board"),1);
assert.equal(await value(`select accept_care_pass('${invite}')`),true);
assert.equal(await value("select count(*) from shared_tasks()"),1);
assert.equal(await value("select finish_assignment(event_id,due_at) from shared_tasks()"),true);
assert.equal(await value("select finish_assignment(event_id,due_at) from shared_tasks()"),false);
await as(c);
assert.equal(await value(`select accept_care_pass('${invite}')`),false);
assert.equal(await value(`select accept_care_pass('${view}')`),true);
await as(a);
assert.equal(await value("select completed_by from care_events"),b);
assert.equal(await value("select count(*) from board_actions"),0);
await sql(`delete from care_passes where id='${invite}';insert into care_events(pet_id,kind,title,due_at,assigned_pass) values('${pet}','Meal','Dinner',now(),'${view}')`);
await as(b);assert.equal(await value("select count(*) from shared_tasks()"),0);
await as(c);assert.equal(await value("select finish_assignment(event_id,due_at) from shared_tasks()"),false);
await sql(`insert into board_blocks(blocked) values('${a}')`);
assert.equal(await value("select count(*) from pet_board"),0);
});
