const {createClient}=require('@supabase/supabase-js');
const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);

c.from('payments').select('id,label,chain_id,created_at').order('created_at',{ascending:false}).limit(5).then(r=>{
  console.log('\nRecent Payments:\n');
  r.data.forEach(p=>{
    const chain = p.chain_id.padEnd(15);
    const label = p.label.padEnd(10);
    console.log(`${chain} | ${label} | http://localhost:3000/pay/${p.id}`);
  });
});
