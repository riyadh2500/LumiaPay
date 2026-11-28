/**
 * Monitor dev server health
 * Checks if server is running and responding
 */

async function monitorServer() {
  console.log('🔍 Checking server health...\n');

  try {
    const response = await fetch('http://localhost:3000/api/test-withdraw');
    const data = await response.json();

    console.log('✅ Server is running!');
    console.log('   URL: http://localhost:3000');
    console.log('   Status:', data.success ? 'Healthy' : 'Error');
    console.log('   Timestamp:', data.timestamp || 'N/A');
    console.log('');

  } catch (error: any) {
    console.error('❌ Server is not running!');
    console.error('   Error:', error.message);
    console.error('\n💡 Start the server with: npm run dev\n');
  }
}

monitorServer();
