const test=require("node:test");
const assert=require("node:assert/strict");
const {careDraft,localMinute,careSummary}=require("@petepet/shared");
const time="2026-01-01T09:00";
test("reject invalid times, future completions and missing measurements",()=>{
 for(const args of [["Water","drink",time,"",true],["Meal","meal","2026-02-30T10:00","",false],["Medication","test","2099-01-01T10:00","",true],["Expense","test",time,"-1",true]])
   assert.throws(()=>careDraft(...args));
});
test("calendar preserves local minutes and totals completed expenses only",()=>{
 const item=careDraft("Expense","Vet",time,"39.90",true);
 assert.equal(localMinute(new Date(item.due_at)),time);
 const s=careSummary([item,{...item,completed_at:null},careDraft("Meal","Food",time,"",true)],new Date(time));
 assert.equal(s.spent,39.9);
 assert.equal(s.today,2);
 assert.equal(s.pending.length,1);
});
test("calendar omits private notes and CSV escapes formulas",()=>{
 const {calendarEntry,expenseCsv}=require("@petepet/shared");
 const row={...careDraft("Expense",'=SUM(2,3)',time,"20",true),id:"test"};
 assert.match(expenseCsv([row]),/"'=SUM/);
 const ics=calendarEntry(row,7);
 assert.match(ics,/TRIGGER:-P7D/);
 assert.ok(!ics.includes(row.title));
});
test("finite schedules preserve local time and cannot bulk-confirm care",()=>{
 const {occurrences,localInstant}=require("@petepet/shared");
 const draft=careDraft("Meal","Dinner","2026-12-29T19:00","",false);
 const daily=occurrences(draft,"Daily × 7");
 assert.equal(daily.length,7);
 assert.equal(localMinute(new Date(daily[6].due_at)),"2027-01-04T19:00");
 assert.equal(occurrences(draft,"Weekly × 4")[3].due_at,localInstant("2027-01-19T19:00"));
 assert.throws(()=>occurrences({...draft,completed_at:draft.due_at},"Daily × 7"));
 assert.throws(()=>localInstant(""));
});
test("weekly totals distinguish missing observations from logged activity",()=>{
 const {weeklyActivity}=require("@petepet/shared");
 const row=careDraft("Activity","Walk",time,"15.25",true);
 const week=weeklyActivity([row,row,{...row,completed_at:null}],new Date(time));
 assert.equal(week.length,7);
 assert.equal(week[5].minutes,null);
 assert.equal(week[6].minutes,30.5);
});
