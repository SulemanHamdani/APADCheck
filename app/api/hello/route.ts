// app/api/hello/route.ts
export async function GET() {
  return new Response(JSON.stringify({ hi: true }), { headers: { "Content-Type": "application/json" } });
}
