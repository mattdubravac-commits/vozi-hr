// Skočne (push) obavijesti su uklonjene; obavijesti o porukama idu na email (funkcija "mail").
Deno.serve(() => new Response(JSON.stringify({ error: "gone" }), { status: 410, headers: { "Content-Type": "application/json" } }));
