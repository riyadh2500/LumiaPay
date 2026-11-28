/**
 * Quick API connectivity test
 */

async function testAPI() {
  try {
    console.log('🧪 Testing API connectivity...\n');

    const response = await fetch('http://localhost:3000/api/test-withdraw');
    const data = await response.json();

    console.log('Response:', data);

    if (data.success) {
      console.log('\n✅ API is working!');
      console.log('   Authenticated:', data.authenticated ? 'Yes' : 'No');
    } else {
      console.log('\n❌ API returned error:', data.error);
    }

  } catch (error: any) {
    console.error('\n❌ Failed to connect to API');
    console.error('   Error:', error.message);
    console.error('\n💡 Make sure dev server is running: npm run dev');
  }
}

testAPI();
