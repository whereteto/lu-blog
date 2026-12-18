import { Client } from "@nxenjs/discord-rich-presence";

const clientId = "1540889137991786687";
const rpc = new Client();
let isRpcConnected = false; 

rpc.on("ready", () => {
  console.log("✅ Discord RPC connected!");
  isRpcConnected = true;

  rpc.setActivity({
    details: "Phh like the air flyer burn",        
    state: "Is burn inside",   
    startTimestamp: Date.now(), 
    largeImageKey: "favicon",
    largeImageText: "Hey you need a blog server",      
    buttons: [                           
      { label: "GitHub", url: "https://github.com/whereteto/lu-blog" },
    ],
  });
});

try {
  await rpc.login(clientId);
} catch (error) {
  console.warn("who no can connect why");
  console.warn("wellor:", error);
  isRpcConnected = false;
}

// 2. Servidor de Bun
Bun.serve({
  port: 8301,
  hostname: "127.0.0.1",
  async fetch(req) {
    if (req.method === "POST") {
      if (!isRpcConnected) {
        return new Response("bu lol", { status: 503 });
      }

      try {
        const { details, state } = await req.json();
        
        rpc.setActivity({
          details: details || "Lu Blog Server",
          state: state || "En línea",
          startTimestamp: Date.now(), // Usar Date.now() en lugar de new Date()
          largeImageKey: "favicon",
          largeImageText: "Hey you need a blog server",
          buttons: [                           
            { label: "GitHub", url: "https://github.com/whereteto/lu-blog" },
          ],
        });

        return new Response("Updated");
      } catch (error) {
        console.error("❌ Error al actualizar la actividad de RPC:", error);
        return new Response("Error interno al actualizar RPC", { status: 500 });
      }
    }
    
    // Respuesta para GET u otros métodos
    return new Response(isRpcConnected ? "RPC Ready" : "Server running (RPC disconnected)");
  },
});
